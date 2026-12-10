// Shared game constants: canvas size, jar geometry and the fail line.
const W = 480;
const H = 760;
const JAR = { left: 30, right: 450, top: 130, floor: 720 };
// Fail line sits 30% down the jar, so the jar can only fill about 70%
const DANGER_Y = Math.round(JAR.top + (JAR.floor - JAR.top) * 0.3);
const DROP_Y = 112;
const FONT = '"Arial Black", "Trebuchet MS", Arial, sans-serif';
