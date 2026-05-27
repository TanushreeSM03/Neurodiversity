import { useState, useEffect, useRef } from 'react';
import { GameTelemetry, HandData, Vector3 } from '../types/student';

// Simulated telemetry data hook
export function useGameTelemetry(sessionId: string | null) {
    const [telemetry, setTelemetry] = useState<GameTelemetry | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const intervalRef = useRef<NodeJS.Timeout>();

    useEffect(() => {
        if (!sessionId) {
            setIsConnected(false);
            setTelemetry(null);
            return;
        }

        // In a real app, this would be a WebSocket or Firestore onSnapshot
        setIsConnected(true);

        let frame = 0;
        const startTime = Date.now();

        intervalRef.current = setInterval(() => {
            frame++;
            const time = Date.now();
            const elapsed = (time - startTime) / 1000;

            // Simulate consistent data movement
            const mockData: GameTelemetry = {
                sessionId,
                timestamp: time,
                frameNumber: frame,
                tracking: {
                    headGaze: {
                        // Simulated gentle head movement
                        expected: { x: 0, y: 0, z: 2 },
                        actual: {
                            x: Math.sin(elapsed * 0.5) * 0.5,
                            y: Math.cos(elapsed * 0.3) * 0.2,
                            z: 2
                        },
                        delta: { x: 0, y: 0, z: 0 }, // computed in real app
                        deltaRate: { x: 0, y: 0, z: 0 }
                    },
                    hands: {
                        dominant: {
                            position: {
                                x: 0.2 + Math.sin(elapsed) * 0.1,
                                y: 1.0 + Math.cos(elapsed * 2) * 0.1,
                                z: 0.5
                            },
                            gesture: elapsed % 5 < 1 ? 'pinch' : 'open',
                            confidence: 0.95,
                            velocity: { x: 0, y: 0, z: 0 }
                        } as HandData,
                        nonDominant: {
                            position: { x: -0.2, y: 0.9, z: 0.5 },
                            gesture: 'open',
                            confidence: 0.9,
                            velocity: { x: 0, y: 0, z: 0 }
                        } as HandData
                    },
                    playerPosition: {
                        position: { x: 0, y: 0, z: 0 },
                        rotation: { pitch: 0, yaw: 0, roll: 0 },
                        deltaFromExpected: 0.1,
                        movementRate: 0.05
                    }
                },
                gameState: {
                    currentRecipe: 'burger',
                    currentStepIndex: Math.floor(elapsed / 10) % 5,
                    totalSteps: 5,
                    stepName: ['Bun Bottom', 'Patty', 'Cheese', 'Lettuce', 'Bun Top'][Math.floor(elapsed / 10) % 5],
                    stepElapsed: (elapsed % 10) * 1000,
                    ingredients: {}
                },
                metrics: {
                    attentionScore: 0.7 + Math.sin(elapsed * 0.2) * 0.2, // 0.5 - 0.9
                    stabilityScore: 0.8 + Math.cos(elapsed * 0.5) * 0.1,
                    restlessnessIndex: 0.1
                }
            };

            setTelemetry(mockData);
        }, 100); // 10Hz updates (simulating 10fps for UI)

        return () => {
            clearInterval(intervalRef.current);
        };
    }, [sessionId]);

    return { telemetry, isConnected };
}
