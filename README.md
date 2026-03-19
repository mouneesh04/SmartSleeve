# SmartSleeve: Intelligent Biomechanical Injury Prevention

SmartSleeve is a hardware-integrated platform designed to monitor muscle strain and posture in real-time to prevent biomechanical injuries.

## Core Algorithms (Location: `src/lib/algorithms.ts`)

### 1. Particle Swarm Optimization (PSO)
Used during the **Calibration** phase. PSO analyzes your resting sensor data to establish a personalized baseline. It treats potential calibration parameters as a "swarm" of particles that converge on optimal thresholds to minimize false positive alerts.
- **Implementation**: `runPSOOptimization()` in `src/lib/algorithms.ts`

### 2. Differential Evolution (DE)
An alternative population-based optimization strategy provided for advanced activity modeling.
- **Implementation**: `runDEOptimization()` in `src/lib/algorithms.ts`

### 3. Weighted Severity Scoring
A real-time monitoring algorithm that aggregates sensor data into a 0-100 severity score:
- **Pressure (60%)**: Derived from FSR sensors to detect acute impact or excessive force.
- **Expansion (25%)**: Derived from Flex sensors to measure muscle contraction intensity.
- **Tilt (15%)**: Derived from Accelerometer data to monitor posture and limb symmetry.
- **Implementation**: `calculateSeverityScore()` in `src/lib/algorithms.ts`

### 4. Genkit Generative AI (Gemini 2.5 Flash)
The **AI Assessment** system utilizes Google's Gemini model via Genkit flows to generate detailed biomechanical risk reports.
- **Location**: `src/ai/flows/ai-injury-risk-assessment-flow.ts`

## Technical Stack
- **Frontend**: Next.js 15 (App Router), React 19, Tailwind CSS, ShadCN UI.
- **Backend**: Firebase Auth, Firestore.
- **AI**: Genkit with Google AI (Gemini 2.5 Flash).
- **Hardware Integration**: Web Serial API.
