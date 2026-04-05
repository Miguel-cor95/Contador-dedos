import cv2
import mediapipe as mp
import math

mp_hands = mp.solutions.hands
mp_drawing = mp.solutions.drawing_utils
mp_drawing_styles = mp.solutions.drawing_styles

TIPS   = [4, 8, 12, 16, 20]
JOINTS = [3, 6, 10, 14, 18]

def distancia(a, b):
    return math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2)

def contar_dedos(landmarks):
    count = 0
    wrist      = landmarks[0]
    thumb_tip  = landmarks[4]
    thumb_base = landmarks[2]
    index_mcp  = landmarks[5]

    if distancia(thumb_tip, index_mcp) > distancia(thumb_base, index_mcp) * 0.9:
        count += 1

    hand_size = distancia(wrist, index_mcp)
    threshold = hand_size * 0.15

    for i in range(1, len(TIPS)):
        tip   = landmarks[TIPS[i]]
        joint = landmarks[JOINTS[i]]
        if (joint.y - tip.y) > threshold:
            count += 1

    return count

def texto_label(n):
    if n == 0: return "ningun dedo levantado"
    if n == 1: return "1 dedo levantado"
    return f"{n} dedos levantados"

def main():
    cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)
    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

    print("Contador de dedos iniciado. Pulsa Q para salir.")

    with mp_hands.Hands(
        max_num_hands=1,
        model_complexity=0,
        min_detection_confidence=0.7,
        min_tracking_confidence=0.6
    ) as hands:
        while cap.isOpened():
            ret, frame = cap.read()
            if not ret:
                continue

            frame = cv2.flip(frame, 1)
            rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            results = hands.process(rgb)

            if results.multi_hand_landmarks:
                hand_landmarks = results.multi_hand_landmarks[0]

                mp_drawing.draw_landmarks(
                    frame,
                    hand_landmarks,
                    mp_hands.HAND_CONNECTIONS,
                    mp_drawing_styles.get_default_hand_landmarks_style(),
                    mp_drawing_styles.get_default_hand_connections_style()
                )

                lm = hand_landmarks.landmark
                n = contar_dedos(lm)
                texto = texto_label(n)

                # Borde negro para el número
                cv2.putText(frame, str(n), (30, 100),
                            cv2.FONT_HERSHEY_SIMPLEX, 3, (0, 0, 0), 8)
                # Color amarillo para el número (BGR)
                cv2.putText(frame, str(n), (30, 100),
                            cv2.FONT_HERSHEY_SIMPLEX, 3, (0, 255, 255), 4)
                
                # Borde negro para el texto
                cv2.putText(frame, texto, (30, 140),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 0), 4)
                # Color blanco para el texto
                cv2.putText(frame, texto, (30, 140),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)

            cv2.imshow("Contador de dedos", frame)

            if cv2.waitKey(1) & 0xFF == ord('q'):
                break
Q
    cap.release()
    cv2.destroyAllWindows()

if __name__ == "__main__":
    main()
