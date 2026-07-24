document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('network-canvas');
    if (!canvas || typeof THREE === 'undefined') {
        console.warn('Three.js or network canvas not found.');
        return;
    }

    // --- SCENE SETUP ---
    const scene = new THREE.Scene();
    
    // Function to handle theme switching
    const setBackgroundTheme = () => {
        const isLight = document.body.getAttribute('data-theme') === 'light';
        scene.background = new THREE.Color(isLight ? 0xffffff : 0x000000);
        return isLight;
    };
    const isLightInitial = setBackgroundTheme();

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1500);
    camera.position.z = 250;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5)); // Capped for performance

    // --- PARTICLES (NODES) ---
    const particleCount = 350; // Increased significantly for higher, even density
    const particles = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleVelocities = [];

    const rangeX = 1000; // Wide enough to cover edges of the screen
    const rangeY = 1000;
    const rangeZ = 600;
    for (let i = 0; i < particleCount; i++) {
        // Random positions within a wider volume
        particlePositions[i * 3] = (Math.random() - 0.5) * rangeX;
        particlePositions[i * 3 + 1] = (Math.random() - 0.5) * rangeY;
        particlePositions[i * 3 + 2] = (Math.random() - 0.5) * rangeZ;

        // Random slow velocities
        particleVelocities.push(
            (Math.random() - 0.5) * 0.25, 
            (Math.random() - 0.5) * 0.25, 
            (Math.random() - 0.5) * 0.25
        );
    }

    particles.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

    // Material for Nodes (Glowing Green)
    const particleMaterial = new THREE.PointsMaterial({
        color: 0xff0044,
        size: 3.5,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending
    });

    const particleSystem = new THREE.Points(particles, particleMaterial);
    scene.add(particleSystem);

    // --- LINES (CONNECTIONS) ---
    const lineMaterial = new THREE.LineBasicMaterial({
        color: 0xff0044,
        transparent: true,
        opacity: 0.2,
        blending: THREE.AdditiveBlending
    });
    
    // We pre-allocate a buffer for the lines to optimize performance
    const maxConnections = 6000; // Increased heavily for dense web
    const linePositions = new Float32Array(maxConnections * 6);
    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    const lineSystem = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(lineSystem);

    // --- THEME OBSERVER ---
    // Adjust colors and blending based on dark/light mode for better visibility
    const applyThemeStyles = (isLight) => {
        if (isLight) {
            // Darker red, normal blending for crisp white background
            particleMaterial.blending = THREE.NormalBlending;
            particleMaterial.color.setHex(0xcc0033);
            lineMaterial.blending = THREE.NormalBlending;
            lineMaterial.color.setHex(0xcc0033);
            lineMaterial.opacity = 0.25;
        } else {
            // Bright neon red, additive blending for pure black background
            particleMaterial.blending = THREE.AdditiveBlending;
            particleMaterial.color.setHex(0xff0044);
            lineMaterial.blending = THREE.AdditiveBlending;
            lineMaterial.color.setHex(0xff0044);
            lineMaterial.opacity = 0.2;
        }
    };
    applyThemeStyles(isLightInitial);

    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.attributeName === 'data-theme') {
                const isLight = setBackgroundTheme();
                applyThemeStyles(isLight);
            }
        });
    });
    observer.observe(document.body, { attributes: true });

    // --- MOUSE INTERACTIVITY (PARALLAX) ---
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    document.addEventListener('mousemove', (event) => {
        const windowHalfX = window.innerWidth / 2;
        const windowHalfY = window.innerHeight / 2;
        mouseX = (event.clientX - windowHalfX) * 0.001;
        mouseY = (event.clientY - windowHalfY) * 0.001;
    });

    // --- RESIZE HANDLING ---
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // --- ANIMATION LOOP ---
    const maxDistance = 130; // Optimal distance for dense but clean connections

    function animate() {
        requestAnimationFrame(animate);

        // 1. Interactive Parallax Effect (smooth interpolation)
        targetX = mouseX * 2.5;
        targetY = mouseY * 2.5;
        
        scene.rotation.x += 0.05 * (targetY - scene.rotation.x);
        scene.rotation.y += 0.05 * (targetX - scene.rotation.y);
        
        // 2. Slow auto-rotation for passive dynamism
        particleSystem.rotation.y += 0.0008;
        lineSystem.rotation.y += 0.0008;
        particleSystem.rotation.z += 0.0004;
        lineSystem.rotation.z += 0.0004;

        // 3. Move particles & Calculate Lines
        const positions = particles.attributes.position.array;
        let vertexIndex = 0;

        for (let i = 0; i < particleCount; i++) {
            // Update individual node positions
            positions[i * 3] += particleVelocities[i * 3];
            positions[i * 3 + 1] += particleVelocities[i * 3 + 1];
            positions[i * 3 + 2] += particleVelocities[i * 3 + 2];

            // Bounce off edges of the virtual space
            if (positions[i * 3] > rangeX / 2 || positions[i * 3] < -rangeX / 2) particleVelocities[i * 3] *= -1;
            if (positions[i * 3 + 1] > rangeY / 2 || positions[i * 3 + 1] < -rangeY / 2) particleVelocities[i * 3 + 1] *= -1;
            if (positions[i * 3 + 2] > rangeZ / 2 || positions[i * 3 + 2] < -rangeZ / 2) particleVelocities[i * 3 + 2] *= -1;

            // Connect nearby nodes
            for (let j = i + 1; j < particleCount; j++) {
                const dx = positions[i * 3] - positions[j * 3];
                const dy = positions[i * 3 + 1] - positions[j * 3 + 1];
                const dz = positions[i * 3 + 2] - positions[j * 3 + 2];
                const distSq = dx * dx + dy * dy + dz * dz;

                if (distSq < maxDistance * maxDistance) {
                    if (vertexIndex < maxConnections * 6) {
                        linePositions[vertexIndex++] = positions[i * 3];
                        linePositions[vertexIndex++] = positions[i * 3 + 1];
                        linePositions[vertexIndex++] = positions[i * 3 + 2];
                        linePositions[vertexIndex++] = positions[j * 3];
                        linePositions[vertexIndex++] = positions[j * 3 + 1];
                        linePositions[vertexIndex++] = positions[j * 3 + 2];
                    }
                }
            }
        }

        // Notify Three.js that geometry has changed
        particles.attributes.position.needsUpdate = true;
        
        lineSystem.geometry.setDrawRange(0, vertexIndex / 3);
        lineSystem.geometry.attributes.position.needsUpdate = true;

        // 4. Render the frame
        renderer.render(scene, camera);
    }

    animate();
});
