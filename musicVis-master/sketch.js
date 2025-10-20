// Global for the controls and input
var controls = null;
// Store visualizations in a container
var vis = null;
// Variable for the p5 sound object
var sound = null;
// Variable for p5 fast Fourier transform
var fourier;

function preload() {
    // Load sound with callbacks
    sound = loadSound(
        'assets/cairo.mp3',
    
        function() {
            console.log('Sound loaded successfully.');
            // Optionally, you can start the sound here if needed
            // sound.loop();
        },
        function(err) {
            console.error('Error loading sound:', err);
        },
        function(percentage) {
            console.log('Loading progress: ' + (percentage * 100) + '%');
        }
    );
}

function setup() {
    createCanvas(windowWidth, windowHeight);
    background(0);
    controls = new ControlsAndInput();

    // Instantiate the FFT object
    fourier = new p5.FFT();

    // Create a new visualization container and add visualizations
    vis = new Visualisations();
    vis.add(new Spectrum());
    vis.add(new WavePattern());
    vis.add(new Needles());
    vis.add(new FireworkEffect());
    vis.add(new bars());
    vis.add(new spiralBeat());
}

function draw() {
    background(0);
    // Draw the selected visualization
    vis.selectedVisual.draw();
    // Draw the controls on top.
    controls.draw();
}

function mouseClicked() {
    controls.mousePressed();
}

function keyPressed() {
    controls.keyPressed(keyCode);
}

// When the window has been resized, resize canvas to fit
// If the visualization needs to be resized, call its onResize method
function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    if (vis.selectedVisual.hasOwnProperty('onResize')) {
        vis.selectedVisual.onResize();
    }
}
