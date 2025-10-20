// Main visualizer class for the firework effect
function FireworkEffect() {
    this.name = "firework"; // Unique name for the visualizer

    var fireworks; // Instance of the Fireworks manager

    // Setup method to initialize the sketch
    this.setup = function () {
        background(0); // Set background color
        frameRate(60); // Set the frame rate
        beatDetect = new BeatDetect(); // Initialize beat detection
        fireworks = new Fireworks(); // Initialize the Fireworks manager
    };
    this.setup();

    // Draw method to render the fireworks and detect beats
    this.draw = function () {
        background(0, 50); // Slight trail effect for visuals
        var spectrum = fourier.analyze(); // Get the frequency spectrum
        var beatLevel = beatDetect.detectBeat(spectrum); // Detect the beat level

        if (beatLevel) {
            fireworks.addFirework(); // Add new firework when a beat is detected
        }
        fireworks.update(beatLevel); // Update all active fireworks
    };
}

