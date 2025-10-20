// Fireworks manager that handles the creation and update of multiple fireworks
function Fireworks() {
    this.fireworks = []; // Array to store multiple fireworks
    
    // Method to add a new firework to the array
    this.addFirework = function() {
    // Randomly generate color and starting position
        var r = random(0, 255);
        var g = random(0, 255);
        var b = random(0, 255);
        var f_colour = color(r, g, b);
        var f_x = random(width * 0.1, width * 0.9); // Randomize start position
        var f_y = random(height * 0.1, height * 0.9);
        var firework = new Firework(f_colour, f_x, f_y);
        this.fireworks.push(firework); // Add new firework to the array
    };
    
    // Update method to animate and draw all active fireworks
    this.update = function(beatLevel) {
        for (var i = 0; i < this.fireworks.length; i++) {
            this.fireworks[i].draw(beatLevel); // Draw each firework
            
              // Remove the firework if it is depleted
            if (this.fireworks[i].depleted) {
                this.fireworks.splice(i, 1);
            }
        }
    }
}
