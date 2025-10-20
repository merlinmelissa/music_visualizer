function bars() {
    this.name = "bars"; 
    /**
     * ParticleManager class
     * Manages the creation, updating, and display of particles dynamically.
     * Uses an array to store particles and filters particles that move out of bounds.
     */
    
    // Expertly constructed ParticleManager class
    class ParticleManager {
        constructor() {
            // Array to store the particles
            this.particlesArray = [];
        }
        
        //Dynamically adds new particles based on the bass amplitude.
        addParticle(amplitude) {
            if (amplitude > 150 && this.particlesArray.length < 150) {
                for (let i = 0; i < 5; i++) {
                    this.particlesArray.push(new Particle()); // Add new Particle instances
                }
            }
        }

        // Complex object management: dynamically remove particles
        updateParticles(isFast) {
            this.particlesArray = this.particlesArray.filter(p => p.isWithinBounds());
            this.particlesArray.forEach(p => {
                p.update(isFast);
                p.display();
            });

            // Dynamically destroy particles if performance degrades
            if (this.particlesArray.length > 100) {
                this.particlesArray.splice(0, 10); // Remove oldest particles to manage memory
            }
        }
    }


    /**
     * Particle class
     * Defines a particle with position, velocity, and acceleration properties.
     * Includes methods to update, display, and check the boundary of the particle.
     */
    class Particle {
        constructor() {
            // Initialize particle properties: random position, velocity, and acceleration
            this.pos = p5.Vector.random2D().mult(250); // Position vector with random direction
            this.vel = createVector(0, 0); // Initial velocity is zero
            this.acc = this.pos.copy().mult(0.0001); // Acceleration based on position
            this.size = random(5, 15); // Random size between 5 and 15
            this.color = [random(0, 255), 255, 255, 150]; // Random color for each particle
            this.trail = []; // Array to store the particle's trail for a fading effect
        }

        /**
         * Updates the particle's position and velocity, and adjusts its size over time.
         * If `isFast` is true, it moves faster.
         * @param {boolean} isFast - Whether the particle moves faster based on bass energy.
         */
        update(isFast) {
            this.vel.add(this.acc); // Update velocity with acceleration
            this.pos.add(this.vel); // Update position with velocity
            if (isFast) {
                this.pos.add(this.vel.mult(2)); // Increase speed if fast movement is needed
            }
            this.size *= 0.98; // Gradually reduce the size for a fading effect
            this.trail.push(this.pos.copy()); // Store the current position in the trail

            // Limit the length of the trail to avoid performance issues
            if (this.trail.length > 10) {
                this.trail.shift(); // Remove the oldest trail position
            }
        }

        /**
         * Checks if the particle is within the canvas bounds.
         * @returns {boolean} - True if the particle is within bounds, otherwise false.
         */
        isWithinBounds() {
            return !(this.pos.x < -width / 2 || this.pos.x > width / 2 || this.pos.y < -height / 2 || this.pos.y > height / 2);
        }

        /**
         * Renders the particle to the canvas with a glow and a fading trail effect.
         */
        display() {
            noStroke(); // Disable strokes for a smooth rendering

            // Draw a recursive glowing effect around the particle
            const drawGlow = (iterations, glowSize) => {
                if (iterations === 0) return;
                fill(this.color[0], 255, 255, 25 - iterations * 5);
                ellipse(this.pos.x, this.pos.y, glowSize);
                drawGlow(iterations - 1, glowSize * 1.2); // Recursive call for glow layers
            };
            drawGlow(5, this.size);

             // Recursive trail rendering
            const drawTrail = (trailArray, i = 0) => { 
                if (i >= trailArray.length) return;
                fill(this.color[0], 255, 255, map(i, 0, trailArray.length, 50, 0));
                ellipse(trailArray[i].x, trailArray[i].y, this.size * 0.5);
                drawTrail(trailArray, i + 1); // Recursive call for trail points
            };
            drawTrail(this.trail);
            
            // Draw the particle itself
            fill(this.color);
            ellipse(this.pos.x, this.pos.y, this.size);
        }
    }

    // Create a new instance of ParticleManager to handle particle creation and updating
    const particleManager = new ParticleManager();

    /**
     * Draw method for the bars visualization.
     * Uses Fourier analysis to create visual effects and manages particle behavior.
     */
    this.draw = () => {
        // Save the current state of transformations
        push();
        colorMode(HSB, 255); // Set color mode to HSB for easier hue management
        angleMode(RADIANS); // Use radians for angle calculations
        blendMode(BLEND); // Set the blend mode to blend for the background

        background(0); // Set background color to black
        noStroke(); // Disable strokes for smoother visual effects
        const spectrum = fourier.analyze(); // Get the frequency spectrum from the Fourier analysis

        // Visualize frequency spectrum using vertical and horizontal lines
        blendMode(ADD); // Additive blending for more vibrant colors
        for (let i = 0; i < spectrum.length; i += 3) {
            const hue = map(i, 0, spectrum.length, 0, 255); // Map the index to a hue value
            const brightness = spectrum[i] / 2.0; // Map the spectrum amplitude to brightness

            fill(hue, 127, brightness, 120); // Set the fill color with hue and brightness
            const x = map(i, 0, spectrum.length, width / 2, width); // Map index to x-coordinate
            const y = map(i, 0, spectrum.length, height / 2, height); // Map index to y-coordinate
             rect(x, 0, 1, height);
            rect(width - x, 0, 1, height);
            rect(0, y, width, 1);
            rect(0, height - y, width, 1);
        }

        // Center the canvas transformation for drawing particles and waveforms
        translate(width / 2, height / 2);

        // Get the bass energy to influence particle creation and movement
        const amplitude = fourier.getEnergy("bass");

        // Add particles based on bass energy
        particleManager.addParticle(amplitude);

        // Update and draw the particles
        particleManager.updateParticles(amplitude > 200);

        // Draw a circular waveform around the center of the canvas
        stroke(255); // Set stroke color to white
        noFill(); // Disable fill for the waveform
        angleMode(DEGREES); // Set angle mode to degrees for circular waveform
        const waveform = fourier.waveform(); // Get the waveform data
        beginShape(); // Begin drawing the waveform shape
        for (let i = 0; i < 360; i += 2) {
            const index = floor(map(i, 0, 360, 0, waveform.length - 1)); // Map angle to waveform index
            const radius = map(waveform[index], -1, 1, 150, 300); // Map waveform value to radius
            const x = radius * cos(i); // Calculate x-coordinate based on radius and angle
            const y = radius * sin(i); // Calculate y-coordinate based on radius and angle
            vertex(x, y); // Add a vertex to the shape
        }
        endShape(CLOSE); // Close the waveform shape

        // Restore the previous transformation state
        pop();
    };
}
