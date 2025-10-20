// Particle constructor (handles both big heart and small particles)
function Particle(x, y, colour, angle, speed, isBigHeart) {
    this.x = x; // Initial x-position
    this.y = y; // Initial y-position
    this.size = isBigHeart ? 100 : 19; // Size based on particle type
    this.angle = angle; // Direction in degrees
    this.speed = speed; // Speed of movement
    this.colour = colour; // Color of the particle
    this.age = 255; // Aging factor for fading out
    this.isBigHeart = isBigHeart; // Differentiates big heart from small particles

    // Draw method for the particle
    this.draw = function (beatLevel) {
        this.update(); // Update particle position and state

        // Calculate fading color based on age
        var r = red(this.colour) - (255 - this.age);
        var g = green(this.colour) - (255 - this.age);
        var b = blue(this.colour) - (255 - this.age);
        var c = color(r, g, b);
        fill(c);

        noStroke(); // No outline

        // Draw the heart shape (big or small based on type)
        if (this.isBigHeart) {
            drawHeart(this.x, this.y, this.size); // Large heart
        } else {
            drawHeart(this.x, this.y, this.size * 0.75); // Smaller hearts
        }

        this.age -= 2; // Gradually fade out over time
    };

    // Update method to handle movement of particles
    this.update = function () {
        if (!this.isBigHeart) {
            // Reduce speed over time for small particles
            this.speed -= 0.05;
            // Update position based on angle and speed
            this.x += cos(this.angle) * this.speed;
            this.y += sin(this.angle) * this.speed;
        }
    };
}

// Function to draw a heart shape at the specified position and size
function drawHeart(x, y, size) {
    beginShape(); // Begin drawing the shape
    vertex(x, y); // Start at the center
    bezierVertex(x - size / 2, y - size / 3, x - size * 0.95, y + size / 2, x, y + size); // Left side of heart
    bezierVertex(x + size * 0.95, y + size / 2, x + size / 2, y - size / 3, x, y); // Right side of heart
    endShape(CLOSE); // Close the shape
}
