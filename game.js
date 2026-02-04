// Store Manager Game - Learn Finance Through Gameplay

class Game {
    constructor() {
        this.canvas = document.getElementById('canvas');
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;

        // Game state
        this.money = 1000;
        this.day = 1;
        this.dailySales = 0;
        this.reputation = 50;
        this.stock = 50;
        this.inventory = [];
        this.selectedItemIndex = -1;
        this.gameRunning = true;
        this.dayCounter = 0;

        // Store items definition
        this.itemTypes = {
            apple: { name: 'Apple', price: 0.5, cost: 0.2, color: 0xff0000 },
            milk: { name: 'Milk', price: 2.0, cost: 0.8, color: 0xffffff },
            bread: { name: 'Bread', price: 1.5, cost: 0.5, color: 0xd2691e },
            banana: { name: 'Banana', price: 0.3, cost: 0.1, color: 0xffff00 },
            orange: { name: 'Orange', price: 0.75, cost: 0.3, color: 0xffa500 },
            cheese: { name: 'Cheese', price: 3.0, cost: 1.0, color: 0xffe4b5 }
        };

        // Custom pricing for each item
        this.customPrices = {
            apple: 0.5,
            milk: 2.0,
            bread: 1.5,
            banana: 0.3,
            orange: 0.75,
            cheese: 3.0
        };

        // Store shelves and items
        this.shelves = [];
        this.shelfItems = [];
        this.customers = [];
        this.healthInspector = null;
        this.inspectionActive = false;
        this.cleanlinessRating = 100;

        this.setupScene();
        this.setupControls();
        this.setupEvents();
        this.gameLoop();
    }

    setupScene() {
        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(50, 100, 50);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        this.scene.add(directionalLight);

        // Sky
        this.scene.background = new THREE.Color(0x87ceeb);
        this.scene.fog = new THREE.Fog(0x87ceeb, 300, 500);

        // Ground/Floor
        const floorGeometry = new THREE.PlaneGeometry(200, 200);
        const floorMaterial = new THREE.MeshLambertMaterial({ color: 0x90ee90 });
        const floor = new THREE.Mesh(floorGeometry, floorMaterial);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.scene.add(floor);

        // Store building
        this.createStoreBuilding();

        // Create shelves with items
        this.createShelves();

        // Create a checkout counter
        this.createCheckout();

        // Create some random customers
        this.spawnCustomers();

        // Camera position
        this.camera.position.set(0, 1.6, 0);
    }

    createStoreBuilding() {
        // Main store structure - walls
        const wallMaterial = new THREE.MeshLambertMaterial({ color: 0xffc0cb });
        
        // Back wall
        const backWall = new THREE.Mesh(
            new THREE.PlaneGeometry(80, 40),
            wallMaterial
        );
        backWall.position.set(0, 20, -40);
        backWall.receiveShadow = true;
        this.scene.add(backWall);

        // Left wall
        const leftWall = new THREE.Mesh(
            new THREE.PlaneGeometry(80, 40),
            wallMaterial
        );
        leftWall.rotation.y = Math.PI / 2;
        leftWall.position.set(-40, 20, 0);
        leftWall.receiveShadow = true;
        this.scene.add(leftWall);

        // Right wall
        const rightWall = new THREE.Mesh(
            new THREE.PlaneGeometry(80, 40),
            wallMaterial
        );
        rightWall.rotation.y = Math.PI / 2;
        rightWall.position.set(40, 20, 0);
        rightWall.receiveShadow = true;
        this.scene.add(rightWall);

        // Roof
        const roofMaterial = new THREE.MeshLambertMaterial({ color: 0x8b4513 });
        const roof = new THREE.Mesh(
            new THREE.PlaneGeometry(80, 80),
            roofMaterial
        );
        roof.rotation.x = Math.PI / 2;
        roof.position.y = 40;
        roof.receiveShadow = true;
        this.scene.add(roof);
    }

    createShelves() {
        const shelfPositions = [
            { x: -20, z: -10 },
            { x: 0, z: -10 },
            { x: 20, z: -10 },
            { x: -20, z: 10 },
            { x: 0, z: 10 },
            { x: 20, z: 10 }
        ];

        const shelfMaterial = new THREE.MeshLambertMaterial({ color: 0x8b7355 });

        shelfPositions.forEach((pos, index) => {
            // Create shelf structure
            const shelf = new THREE.Mesh(
                new THREE.BoxGeometry(8, 12, 3),
                shelfMaterial
            );
            shelf.position.set(pos.x, 6, pos.z);
            shelf.castShadow = true;
            shelf.receiveShadow = true;
            this.scene.add(shelf);
            this.shelves.push(shelf);

            // Add items on shelf
            const itemType = Object.keys(this.itemTypes)[index % Object.keys(this.itemTypes).length];
            this.addItemsToShelf(index, itemType, pos);
        });
    }

    addItemsToShelf(shelfIndex, itemType, position) {
        const itemDef = this.itemTypes[itemType];
        const itemsPerShelf = Math.floor(this.stock / Object.keys(this.itemTypes).length);

        for (let i = 0; i < Math.min(8, itemsPerShelf); i++) {
            const item = this.createItem(itemType);
            const offsetX = (i % 4) * 1.5 - 2.25;
            const offsetY = Math.floor(i / 4) * 2.5 + 1;
            item.position.set(position.x + offsetX, 6 + offsetY, position.z);
            this.scene.add(item);
            this.shelfItems.push({
                mesh: item,
                type: itemType,
                shelfIndex: shelfIndex,
                price: itemDef.price,
                cost: itemDef.cost
            });
        }
    }

    createItem(type) {
        const itemDef = this.itemTypes[type];
        let geometry;
        
        switch(type) {
            case 'apple':
            case 'banana':
            case 'orange':
                geometry = new THREE.SphereGeometry(0.3, 8, 8);
                break;
            case 'milk':
                geometry = new THREE.BoxGeometry(0.4, 0.8, 0.4);
                break;
            case 'bread':
                geometry = new THREE.BoxGeometry(0.5, 0.3, 0.3);
                break;
            case 'cheese':
                geometry = new THREE.BoxGeometry(0.4, 0.2, 0.4);
                break;
        }

        const material = new THREE.MeshPhongMaterial({ color: itemDef.color });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData.itemType = type;
        return mesh;
    }

    createCheckout() {
        const checkoutMaterial = new THREE.MeshLambertMaterial({ color: 0x4169e1 });
        const checkout = new THREE.Mesh(
            new THREE.BoxGeometry(15, 2, 4),
            checkoutMaterial
        );
        checkout.position.set(0, 1, 35);
        checkout.castShadow = true;
        checkout.receiveShadow = true;
        this.scene.add(checkout);

        // Register
        const registerMaterial = new THREE.MeshLambertMaterial({ color: 0xffd700 });
        const register = new THREE.Mesh(
            new THREE.BoxGeometry(2, 2, 2),
            registerMaterial
        );
        register.position.set(-6, 2.5, 35);
        register.castShadow = true;
        this.scene.add(register);
    }

    spawnCustomers() {
        const customerCount = Math.min(3, Math.floor(this.reputation / 20));
        for (let i = 0; i < customerCount; i++) {
            this.addCustomer();
        }
    }

    addCustomer() {
        const customerMaterial = new THREE.MeshPhongMaterial({ color: Math.random() * 0xffffff });
        const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 1.2, 4, 8), customerMaterial);
        body.position.set(
            Math.random() * 30 - 15,
            1,
            Math.random() * 40 - 10
        );
        body.castShadow = true;
        this.scene.add(body);

        this.customers.push({
            mesh: body,
            targetPos: new THREE.Vector3(Math.random() * 20 - 10, 1, 25),
            money: Math.random() * 50 + 10,
            itemsInCart: [],
            isLeavingStore: false,
            timeInStore: 0
        });
    }

    setupControls() {
        this.keys = {};
        this.mouseDown = false;
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();

        document.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
            
            // Number keys for item selection
            if (e.key >= '1' && e.key <= '9') {
                const index = parseInt(e.key) - 1;
                if (index < this.inventory.length) {
                    this.selectedItemIndex = index;
                }
            }

            if (e.key === 'e' || e.key === 'E') {
                this.placeItem();
            }

            if (e.key === 'p' || e.key === 'P') {
                this.togglePricingPanel();
            }
        });

        document.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });

        document.addEventListener('mousemove', (e) => {
            this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
            this.updateCameraRotation(e.movementX, e.movementY);
        });

        document.addEventListener('click', () => {
            if (document.pointerLockElement !== this.canvas) {
                this.canvas.requestPointerLock();
            }
        });

        document.addEventListener('click', (e) => {
            if (document.pointerLockElement === this.canvas) {
                this.pickupItem();
            }
        });

        this.canvas.addEventListener('click', () => {
            this.canvas.requestPointerLock = this.canvas.requestPointerLock || this.canvas.mozRequestPointerLock;
        });
    }

    setupEvents() {
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    updateCameraRotation(movementX, movementY) {
        if (document.pointerLockElement !== this.canvas) return;

        const sensitivity = 0.005;
        this.camera.rotation.order = 'YXZ';
        this.camera.rotation.y -= movementX * sensitivity;
        this.camera.rotation.x -= movementY * sensitivity;

        this.camera.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.camera.rotation.x));
    }

    movePlayer() {
        const moveSpeed = 0.2;
        const direction = new THREE.Vector3();

        if (this.keys['w'] || this.keys['arrowup']) direction.z -= 1;
        if (this.keys['s'] || this.keys['arrowdown']) direction.z += 1;
        if (this.keys['a'] || this.keys['arrowleft']) direction.x -= 1;
        if (this.keys['d'] || this.keys['arrowright']) direction.x += 1;

        if (direction.length() > 0) {
            direction.normalize();
            const euler = new THREE.Euler(0, this.camera.rotation.y, 0, 'YXZ');
            direction.applyEuler(euler);
            this.camera.position.addScaledVector(direction, moveSpeed);
        }

        // Keep player in bounds
        this.camera.position.x = Math.max(-40, Math.min(40, this.camera.position.x));
        this.camera.position.z = Math.max(-40, Math.min(40, this.camera.position.z));
    }

    pickupItem() {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.shelfItems.map(i => i.mesh));

        if (intersects.length > 0) {
            const pickedMesh = intersects[0].object;
            const shelfItem = this.shelfItems.find(item => item.mesh === pickedMesh);

            if (shelfItem && this.money >= shelfItem.cost) {
                this.money -= shelfItem.cost;
                this.inventory.push({
                    type: shelfItem.type,
                    name: this.itemTypes[shelfItem.type].name,
                    buyPrice: shelfItem.cost,
                    sellPrice: this.customPrices[shelfItem.type] || shelfItem.price
                });
                this.scene.remove(pickedMesh);
                this.shelfItems = this.shelfItems.filter(item => item.mesh !== pickedMesh);
                this.stock--;
                this.showNotification(`Bought ${this.itemTypes[shelfItem.type].name} for $${shelfItem.cost.toFixed(2)}`);
                this.updateUI();
            } else if (this.money < shelfItem.cost) {
                this.showNotification('Not enough money!');
            }
        }
    }

    placeItem() {
        if (this.selectedItemIndex >= 0 && this.selectedItemIndex < this.inventory.length) {
            const item = this.inventory[this.selectedItemIndex];
            
            // Sell item to customer
            const nearbyCustomer = this.findNearbyCustomer(5);
            if (nearbyCustomer) {
                const salePrice = this.customPrices[item.type] || item.sellPrice;
                const profit = salePrice;
                this.money += profit;
                this.dailySales += profit;
                
                // Calculate customer satisfaction based on price vs cost
                const pricePercentage = (salePrice / (this.itemTypes[item.type].cost * 3)) * 100;
                let feedback = '';
                let satisfaction = 0;
                
                if (pricePercentage > 300) {
                    feedback = '😠 Too expensive!';
                    satisfaction = -10;
                } else if (pricePercentage > 200) {
                    feedback = '😒 Bit pricey...';
                    satisfaction = 2;
                } else if (pricePercentage > 150) {
                    feedback = '😐 Fair price';
                    satisfaction = 5;
                } else if (pricePercentage > 100) {
                    feedback = '😊 Good deal!';
                    satisfaction = 10;
                } else {
                    feedback = '😄 Steal of a deal!';
                    satisfaction = 15;
                }
                
                this.reputation = Math.max(0, Math.min(100, this.reputation + satisfaction));
                this.showCustomerFeedback(nearbyCustomer, feedback, salePrice);
                this.showNotification(`Sold ${item.name} for $${profit.toFixed(2)}! ${feedback}`);
                this.inventory.splice(this.selectedItemIndex, 1);
                this.selectedItemIndex = -1;
                this.updateUI();
            } else {
                this.showNotification('No customer nearby!');
            }
        }
    }

    findNearbyCustomer(range) {
        for (let customer of this.customers) {
            if (!customer.isLeavingStore) {
                const dist = this.camera.position.distanceTo(customer.mesh.position);
                if (dist < range) {
                    return customer;
                }
            }
        }
        return null;
    }

    updateCustomers() {
        this.customers = this.customers.filter(c => {
            if (c.isLeavingStore) {
                c.mesh.position.z += 0.3;
                if (c.mesh.position.z > 50) {
                    this.scene.remove(c.mesh);
                    return false;
                }
            } else {
                // Random walk
                c.targetPos.x += (Math.random() - 0.5) * 2;
                c.targetPos.z += (Math.random() - 0.5) * 2;
                c.targetPos.x = Math.max(-35, Math.min(35, c.targetPos.x));
                c.targetPos.z = Math.max(-35, Math.min(35, c.targetPos.z));

                const direction = c.targetPos.clone().sub(c.mesh.position).normalize();
                c.mesh.position.addScaledVector(direction, 0.1);

                c.timeInStore++;

                // Random chance to leave
                if (Math.random() < 0.001 || c.timeInStore > 500) {
                    c.isLeavingStore = true;
                }
            }
            return true;
        });

        // Spawn new customers randomly
        if (Math.random() < 0.01 && this.customers.length < 5) {
            this.addCustomer();
        }
    }

    updateDay() {
        this.dayCounter++;
        if (this.dayCounter > 600) { // 10 seconds per day
            this.dayCounter = 0;
            this.day++;
            
            // Daily costs
            const dailyCost = 50;
            this.money -= dailyCost;
            
            // Decrease cleanliness over time
            this.cleanlinessRating = Math.max(0, this.cleanlinessRating - Math.random() * 5);
            
            // Random health inspector visit (5-15% chance per day)
            if (Math.random() < 0.10 && !this.inspectionActive && !this.healthInspector) {
                this.spawnHealthInspector();
            }
            
            // Restock shelves
            if (this.money >= 100) {
                this.restockShelves();
            }

            // Check game state
            if (this.money < 0) {
                this.endGame('BANKRUPTCY! You ran out of money!');
            }

            // Difficulty increase
            if (this.day % 5 === 0) {
                this.reputation = Math.min(100, this.reputation + 5);
                this.showNotification(`Day ${this.day}! Store reputation increased!`);
            }

            this.updateUI();
        }
    }

    restockShelves() {
        // Clear existing items and restock
        this.shelfItems.forEach(item => this.scene.remove(item.mesh));
        this.shelfItems = [];

        const shelfData = [
            { x: -20, z: -10, type: 'apple' },
            { x: 0, z: -10, type: 'milk' },
            { x: 20, z: -10, type: 'bread' },
            { x: -20, z: 10, type: 'banana' },
            { x: 0, z: 10, type: 'orange' },
            { x: 20, z: 10, type: 'cheese' }
        ];

        shelfData.forEach((shelf, index) => {
            this.addItemsToShelf(index, shelf.type, { x: shelf.x, z: shelf.z });
        });

        this.money -= 50;
        this.stock = 50;
    }

    updateUI() {
        document.getElementById('dayDisplay').textContent = this.day;
        document.getElementById('moneyDisplay').textContent = '$' + this.money.toFixed(2);
        document.getElementById('salesDisplay').textContent = '$' + this.dailySales.toFixed(2);
        document.getElementById('reputationDisplay').textContent = this.reputation + '%';
        document.getElementById('stockDisplay').textContent = this.shelfItems.length;
        document.getElementById('cleanlinessDisplay').textContent = Math.floor(this.cleanlinessRating) + '%';

        const inventoryList = document.getElementById('inventoryList');
        if (this.inventory.length === 0) {
            inventoryList.innerHTML = '<div class="instruction">Empty inventory</div>';
        } else {
            inventoryList.innerHTML = this.inventory.map((item, i) => 
                `<div class="inventory-item" style="${i === this.selectedItemIndex ? 'border: 1px solid #00ff00;' : ''}">
                    [${i + 1}] ${item.name} - Sell: $${item.sellPrice.toFixed(2)}
                </div>`
            ).join('');
        }
    }

    showNotification(message) {
        const notification = document.getElementById('notification');
        notification.textContent = message;
        notification.style.display = 'block';
        setTimeout(() => {
            notification.style.display = 'none';
        }, 3000);
    }

    endGame(reason) {
        this.gameRunning = false;
        const gameOverScreen = document.getElementById('gameOverScreen');
        gameOverScreen.innerHTML = `
            <h1>GAME OVER</h1>
            <p>${reason}</p>
            <p>Days Survived: ${this.day}</p>
            <p>Final Money: $${this.money.toFixed(2)}</p>
            <p>Total Sales: $${this.dailySales.toFixed(2)}</p>
            <p>Reputation Reached: ${this.reputation}%</p>
            <button onclick="location.reload()">Play Again</button>
        `;
        gameOverScreen.style.display = 'block';
    }

    togglePricingPanel() {
        const panel = document.getElementById('pricingPanel');
        if (panel.style.display === 'block') {
            panel.style.display = 'none';
        } else {
            this.updatePricingPanel();
            panel.style.display = 'block';
        }
    }

    updatePricingPanel() {
        const panel = document.getElementById('pricingPanel');
        let html = '<h2>💰 Price Menu</h2>';
        html += '<p style="margin-bottom: 20px; color: #aaffaa;">Set prices for your items. Higher prices = more profit but less customers!</p>';

        Object.entries(this.itemTypes).forEach(([key, itemDef]) => {
            const currentPrice = this.customPrices[key];
            const costPrice = itemDef.cost;
            const profitMargin = ((currentPrice - costPrice) / costPrice * 100).toFixed(0);
            
            html += `
                <div class="price-item">
                    <div>
                        <div class="price-item-name">${itemDef.name}</div>
                        <div class="price-item-info">Cost: $${costPrice.toFixed(2)} | Margin: ${profitMargin}%</div>
                    </div>
                    <div class="price-controls">
                        <input type="number" class="price-input" id="price-${key}" value="${currentPrice.toFixed(2)}" step="0.05" min="0">
                        <button class="price-button" onclick="game.setPrice('${key}', document.getElementById('price-${key}').value)">Set</button>
                    </div>
                </div>
            `;
        });

        html += '<button class="close-pricing" onclick="game.togglePricingPanel()">Close (Press P)</button>';
        panel.innerHTML = html;
    }

    setPrice(itemType, newPrice) {
        const price = parseFloat(newPrice);
        if (isNaN(price) || price < 0) {
            this.showNotification('Invalid price!');
            return;
        }

        const costPrice = this.itemTypes[itemType].cost;
        const profitMargin = ((price - costPrice) / costPrice * 100).toFixed(0);

        if (price < costPrice) {
            this.showNotification(`⚠️ Selling below cost! (${profitMargin}% loss)`);
        }

        this.customPrices[itemType] = price;
        this.showNotification(`${this.itemTypes[itemType].name} price set to $${price.toFixed(2)}!`);
        this.updatePricingPanel();
    }

    showCustomerFeedback(customer, feedback, price) {
        // Create floating feedback text
        const div = document.createElement('div');
        div.className = 'customer-feedback';
        div.textContent = feedback;
        div.style.left = window.innerWidth / 2 + 'px';
        div.style.top = window.innerHeight / 2 + 'px';
        div.style.color = feedback.includes('😠') || feedback.includes('😒') ? '#ff6666' : 
                          feedback.includes('😊') || feedback.includes('😄') ? '#66ff66' : '#ffff66';
        document.getElementById('gameContainer').appendChild(div);
        
        setTimeout(() => div.remove(), 2000);
    }

    spawnHealthInspector() {
        // Create inspector NPC (looks like a customer but distinct)
        const inspectorMaterial = new THREE.MeshPhongMaterial({ color: 0x333333 });
        const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 1.3, 4, 8), inspectorMaterial);
        body.position.set(-35, 1, 25); // Spawns at store entrance
        body.castShadow = true;
        this.scene.add(body);

        // Add a hat (cube on top) to distinguish inspector
        const hatMaterial = new THREE.MeshPhongMaterial({ color: 0x000000 });
        const hat = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.2, 0.6), hatMaterial);
        hat.position.set(-35, 2.3, 25);
        hat.castShadow = true;
        this.scene.add(hat);

        this.healthInspector = {
            mesh: body,
            hat: hat,
            targetPos: new THREE.Vector3(0, 1, -5),
            inspectionTime: 300, // 5 seconds of walking around
            isInspecting: false,
            inspectionScore: 100
        };

        this.inspectionActive = true;
        this.showInspectionAlert('🚨 HEALTH INSPECTOR ARRIVED!');
    }

    showInspectionAlert(message) {
        const alert = document.getElementById('inspectionAlert');
        alert.textContent = message;
        alert.style.display = 'block';
        setTimeout(() => {
            alert.style.display = 'none';
        }, 3000);
    }

    updateHealthInspector() {
        if (!this.healthInspector) return;

        const inspector = this.healthInspector;

        if (inspector.inspectionTime > 0) {
            inspector.inspectionTime--;

            // Move inspector around store
            const direction = inspector.targetPos.clone().sub(inspector.mesh.position).normalize();
            inspector.mesh.position.addScaledVector(direction, 0.08);
            inspector.hat.position.copy(inspector.mesh.position);
            inspector.hat.position.y += 2.3 - 1;

            // Change target randomly
            if (Math.random() < 0.02) {
                inspector.targetPos.set(
                    Math.random() * 60 - 30,
                    1,
                    Math.random() * 50 - 30
                );
            }

            // Calculate inspection score based on cleanliness
            inspector.inspectionScore = this.cleanlinessRating;
        } else {
            // Inspection complete
            this.completeInspection();
        }
    }

    completeInspection() {
        if (!this.healthInspector) return;

        const score = this.healthInspector.inspectionScore;
        const inspector = this.healthInspector;

        // Remove inspector
        this.scene.remove(inspector.mesh);
        this.scene.remove(inspector.hat);

        let fine = 0;
        let reputationChange = 0;
        let result = '';

        if (score >= 80) {
            result = '✅ PASSED INSPECTION!\n';
            result += `Score: ${Math.floor(score)}/100\n`;
            result += 'Excellent cleanliness! Your reputation improved.';
            reputationChange = 15;
        } else if (score >= 60) {
            result = '⚠️ CONDITIONAL PASS\n';
            result += `Score: ${Math.floor(score)}/100\n`;
            result += 'Some issues found. Small fine imposed.';
            fine = 100;
            reputationChange = 5;
        } else if (score >= 40) {
            result = '❌ FAILED INSPECTION\n';
            result += `Score: ${Math.floor(score)}/100\n`;
            result += 'Major issues! Significant fine imposed.';
            fine = 250;
            reputationChange = -20;
        } else {
            result = '❌ SEVERE VIOLATIONS\n';
            result += `Score: ${Math.floor(score)}/100\n`;
            result += 'Store closure warning! Heavy fine!';
            fine = 500;
            reputationChange = -40;
        }

        this.money -= fine;
        this.reputation = Math.max(0, Math.min(100, this.reputation + reputationChange));

        const report = document.getElementById('inspectionReport');
        report.innerHTML = `
            <h2>🏛️ HEALTH INSPECTION REPORT</h2>
            <div class="inspection-score ${score >= 60 ? 'inspection-passed' : 'inspection-failed'}">
                Score: ${Math.floor(score)}/100
            </div>
            <div class="inspection-details">
                ${result.split('\n').map(line => '<div>' + line + '</div>').join('')}
            </div>
            <div class="inspection-details">
                <strong>Fine: $${fine}</strong><br>
                <strong>Reputation Change: ${reputationChange > 0 ? '+' : ''}${reputationChange}</strong>
            </div>
            <button class="close-inspection" onclick="game.closeInspectionReport()">Continue</button>
        `;
        report.style.display = 'block';

        this.healthInspector = null;
        this.inspectionActive = false;
    }

    closeInspectionReport() {
        document.getElementById('inspectionReport').style.display = 'none';
    }

    // Clean up store to improve cleanliness
    cleanStore() {
        if (this.money >= 50) {
            this.money -= 50;
            this.cleanlinessRating = 100;
            this.showNotification('Store cleaned! Cleanliness restored to 100%');
            this.updateUI();
        } else {
            this.showNotification('Not enough money to clean store ($50 needed)');
        }
    }

    gameLoop() {
        requestAnimationFrame(() => this.gameLoop());

        if (!this.gameRunning) return;

        this.movePlayer();
        this.updateCustomers();
        this.updateHealthInspector();
        this.updateDay();

        this.renderer.render(this.scene, this.camera);
    }
}

// Make game globally accessible for UI interactions
let game = null;

// Start game when page loads
window.addEventListener('load', () => {
    game = new Game();
});
