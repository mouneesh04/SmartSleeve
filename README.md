# SmartSleeve: Intelligent Biomechanical Injury Prevention

SmartSleeve is a hardware-integrated platform designed to monitor muscle strain and posture in real-time to prevent biomechanical injuries.

## Core Algorithms

### 1. Particle Swarm Optimization (PSO)
Used during the **Calibration** phase. PSO analyzes your resting sensor data (while you are still and relaxed) to establish a personalized baseline. It treats potential calibration parameters as a "swarm" of particles that converge on the optimal thresholds to minimize false positive alerts during active use.

### 2. Weighted Severity Scoring
A real-time monitoring algorithm that aggregates sensor data into a 0-100 severity score:
- **Pressure (60%)**: Derived from FSR sensors to detect acute impact or excessive force.
- **Expansion (25%)**: Derived from Flex sensors to measure muscle contraction intensity.
- **Tilt (15%)**: Derived from Accelerometer data to monitor posture and limb symmetry.

### 3. Genkit Generative AI (Gemini 2.5 Flash)
The **AI Assessment** system utilizes Google's Gemini model via Genkit flows. It analyzes:
- Historical sensor summaries.
- Natural language descriptions of recent activity.
- Environmental factors (temperature/humidity).
It generates detailed markdown reports identifies specific biomechanical risks and actionable recovery recommendations.

## Technical Stack
- **Frontend**: Next.js 15 (App Router), React 19, Tailwind CSS, ShadCN UI.
- **Backend**: Firebase Auth, Firestore.
- **AI**: Genkit with Google AI (Gemini 2.5 Flash).
- **Hardware Integration**: Web Serial API (for ESP32/Arduino communication).
