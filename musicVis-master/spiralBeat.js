function spiralBeat() {
    this.name = "spiralBeat"; 

    // Internal variables for angle, noise step, and progression
    let angle = 0; 
    const noiseStep = 0.01; 
    let prog = 0;
    const progThresh = 180; // Threshold for triggering noise progression
    const seedThresh = 100; // Threshold for reseeding noise

    // Class to manage multiple particles within the sketch
    class ParticleManager {
        constructor() {
            this.particles = []; // Array to store all particle instances
        }

        // Adds new particles dynamically based on energy levels
        addParticle(energy) {
            if (energy > 150 && this.particles.length < 100) {
                this.particles.push(new Particle()); // Create new particles if conditions met
            }

            // Filters out particles that go off-screen
            this.particles = this.particles.filter(p => p.isInBounds());
        }

        // Updates and draws all particles
        updateAndDrawParticles() {
            // Advanced looping (use of recursion)
            const recursiveUpdate = (index = 0) => {
                if (index >= this.particles.length) return; // Base case
                this.particles[index].update();
                this.particles[index].display();
                recursiveUpdate(index + 1); // Recursive step
            };
            recursiveUpdate();
        }
    }

    // Class to represent a single particle with physics properties
    class Particle {
        constructor() {
            this.pos = createVector(random(width), random(height)); // Random starting position
            this.vel = p5.Vector.random2D().mult(random(1, 3)); // Random velocity
            this.size = random(5, 15); // Random particle size
        }

        // Updates particle position and reduces size over time
        update() {
            this.pos.add(this.vel); // Moves particle based on velocity
            this.size = this.size > 1 ? this.size * 0.95 : 0.5; // Gradual size reduction for a disappearing effect
        }

        // Renders the particle on the canvas
        display() {
            noStroke(); // No outline around the particle
            fill(255, 100); // Semi-transparent white
            ellipse(this.pos.x, this.pos.y, this.size); // Draws the particle
        }

        // Checks if the particle is within the screen bounds and still visible
        isInBounds() {
            return (
                this.pos.x > 0 && this.pos.x < width &&
                this.pos.y > 0 && this.pos.y < height &&
                this.size > 0.5
            );
        }
    }

    const particleManager = new ParticleManager(); // Instantiate the ParticleManager

    // A closure for generating noise lines based on energy levels
    const noiseLine = (() => {
        let noiseProg = prog; // Internal progression variable for noise movement

        // Returns a function that draws a noise-based line
        return (energy1, energy2) => {
            push(); // Save the current drawing state
            translate(width / 2, height / 2); // Move origin to center of canvas

            beginShape(); // Begin drawing a shape
            noFill(); // No fill color for the shape

            // Dynamic stroke color based on energy levels (HSB color mode)
            colorMode(HSB); 
            stroke(map(energy1, 0, 255, 0, 255), 255, 255);
            strokeWeight(3); // Set stroke thickness

            // Draws vertices based on noise function
            for (let i = 0; i < 100; i++) {
                const x = map(noise(i * noiseStep + noiseProg), 0, 1, -70, 70);
                const y = map(noise(i * noiseStep + noiseProg + 1000), 0, 1, -70, 70);
                vertex(x, y); // Add vertex point to the shape
            }
            endShape(); // Complete the shape

            // Update progression if energy threshold is met
            if (energy1 > progThresh && energy2 > seedThresh) {
                noiseProg += 0.05;
                noiseSeed();
            } else if (energy1 > progThresh) {
                noiseProg += 0.03; 
            } else if (energy2 > seedThresh) {
                noiseSeed();
            }

            pop(); // Restore previous drawing state
        };
    })();

    // Main draw method for the visualizer
    this.draw = () => {
        push(); // Save the current drawing state
        const spectrum = fourier.analyze(); // Get the frequency spectrum from audio
        translate(width / 2, height / 2); // Center the origin
        angleMode(DEGREES); // Set angle mode to degrees for rotations
        noStroke(); // Disable stroke for the ellipses

        // Array to store circle data
        const circles = [];

        // Loop through spectrum to generate circle data
        for (let i = 0; i < spectrum.length; i += 30) {
            const diameter = map(spectrum[i], 0, 255, 0, height * 0.35);
            const colorValue = map(spectrum[i], 0, 255, 0, 255);

            // Add clockwise and counterclockwise circles
            circles.push({
                xClockwise: 750 * cos(-angle),
                yClockwise: 310 * sin(-angle),
                xCounterClockwise: -750 * cos(-angle),
                yCounterClockwise: -190 * sin(-angle),
                diameter,
                colorValue
            });
        }

        // Draw circles using stored data
        circles.forEach(circle => {
            fill(circle.colorValue, 255 - circle.colorValue, 155);
            ellipse(circle.xClockwise, circle.yClockwise, circle.diameter / 2, circle.diameter / 2);
            ellipse(circle.xCounterClockwise, circle.yCounterClockwise, circle.diameter / 2, circle.diameter / 2);
        });

        pop(); // Restore drawing state

        // Draw dynamic radial lines around the center based on amplitude
        const amplitude = fourier.analyze(); // Re-analyze audio for real-time amplitude
        for (let i = 0; i < 360; i += 5) {
            push(); // Save state for each line
            translate(width / 2, height / 2);
            strokeWeight(3 + map(amplitude[i % amplitude.length], 0, 255, 0, 2)); // Vary line thickness

            colorMode(HSB); // HSB for dynamic line color
            const lineColor = color(
                map(i, 0, 360, 0, 255), 
                255, 
                map(amplitude[i % amplitude.length], 0, 255, 100, 255)
            );
            stroke(lineColor);

            // Calculate line length based on amplitude
            const length = map(amplitude[i % amplitude.length], 0, 255, 50, 400);
            line(0, 0, length * cos(i), length * sin(i)); // Draw radial lines
            pop();
        }

        // Draw a pulsating central circle based on bass energy
        push();
        translate(width / 2, height / 2);
        const bassEnergy = fourier.getEnergy("bass"); // Get bass energy

        // Dynamic color selection based on bass energy
        const colorOptions = [
            color(218, 112, 214), 
            color(100, 149, 237), 
            color(255, 105, 180)
        ];

        // Pick a color based on the bass energy value
        const chosenColor = colorOptions[int(map(bassEnergy, 0, 255, 0, 3)) % colorOptions.length];
        fill(chosenColor);

        // Dynamically size the central circle based on the spectrum
        const pulseSize = map(spectrum[0], 0, 255, 40, 100);
        ellipse(0, 0, pulseSize + 150, pulseSize + 150); // Draw the central ellipse
        pop();

        // Draw rotating arcs around the central ellipse
        push();
        translate(width / 2, height / 2);
        noFill(); // No fill for the arcs
        strokeWeight(2);
        stroke(255); // White arcs
        for (let i = 0; i < 360; i += 60) {
            const arcSize = map(spectrum[i % spectrum.length], 0, 255, 50, 200);
            arc(0, 0, arcSize, arcSize, angle + i, angle + i + 30); // Draw each arc
        }
        angle += 0.1; // Increment angle for rotation
        pop();

        // Draw music bars on either side of the screen
        push();
        colorMode(HSB); // HSB for dynamic bar color
        const w = width / 1024; // Bar width based on canvas size
        noStroke(); // No outline for the bars

        for (let t = -1; t <= 1; t += 2) { // Iterate over left and right sides
            for (let i = -1; i < spectrum.length / 2; i += 5) {
                const amplitude = spectrum[i];
                let yPos = map(amplitude, 0, 1024, height, 0);

                // Dynamic bar position adjustments based on index
                if (i % 4 === 0) {
                    yPos * 1.05;
                } else if (i % 9 === 0) {
                    yPos * 1.07;
                } else if (i % 7 === 0) {
                    yPos * 1.09;
                }

                fill(i, 255, 255); // Color based on index
                if (t === 1) {
                    rect(i * w, height, w * 3, yPos - height - 50); // Right side bars
                    rect(i * w, yPos - 60, w * 3, w * 3); // Right side rectangles
                } else {
                    rect(width - i * w, height, w * 3, yPos - height - 50); // Left side bars
                    rect(width - i * w, yPos - 60, w * 3, w * 3); // Left side rectangles
                }
            }
        }

        // Reanalyze and update noise line based on bass and treble energy
        fourier.analyze();
        const b = fourier.getEnergy("bass");
        const t = fourier.getEnergy("treble");
        noiseLine(b, t);
        pop();

        // Update and draw particles
        particleManager.addParticle(fourier.getEnergy("bass")); 
        particleManager.updateAndDrawParticles(); 
    };
}

