// Firework constructor
function Firework(colour, x, y) {
    this.colour = colour; // Color of the firework
    this.x = x; // X-coordinate
    this.y = y; // Y-coordinate

    this.particles = []; // Array to hold particles
    this.exploded = false; // Explosion state
    this.depleted = false; // Indicates if the firework is done
    this.explosionDelay = 30; // Frames before explosion

    // Create a large particle to represent the big heart initially
    this.bigHeart = new Particle(this.x, this.y, this.colour, 0, 0, true);

    // Draw method for the firework
    this.draw = function (beatLevel) {
        if (!this.exploded) {
            // Draw the big heart before the explosion
            this.bigHeart.draw(beatLevel);
            this.explosionDelay--;

            // Shrink the big heart as the explosion nears
            if (this.explosionDelay <= 10 && this.explosionDelay > 0) {
                this.bigHeart.size *= 0.9; // Gradual shrinking
            }

            // Trigger the explosion when the delay reaches 0
            if (this.explosionDelay <= 0) {
                this.explode();
            }
        } else {
            // Draw all particles post-explosion
            for (var i = 0; i < this.particles.length; i++) {
                this.particles[i].draw(beatLevel);
            }

            // If the particles have all slowed down, mark the firework as depleted
            if (this.particles.length > 0 && this.particles[0].speed <= 0) {
                this.depleted = true;
            }
        }
    };

    // Method to handle the explosion logic
    this.explode = function () {
        this.exploded = true; // Mark the firework as exploded

        // Generate particles in a circular explosion (spread in all directions)
        for (var i = 0; i < 360; i += 15) {
            this.particles.push(new Particle(this.x, this.y, this.colour, i, 5, false));
        }
    };
}