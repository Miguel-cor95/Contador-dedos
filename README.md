# Contador de dedos

Detector en tiempo real que cuenta los dedos que tienes levantados usando la cámara. Hay dos versiones: una web que funciona directamente en el navegador y una versión de escritorio en Python.

## Versión web

Abre `index.html` en el navegador, pulsa **Iniciar cámara** y muestra tu mano. Sin instalaciones.

Se puede desplegar en GitHub Pages sin ninguna configuración adicional.

## Versión Python

Requiere Python 3.10, no instalar una version superior que da problemas.

```bash
# Crear y activar entorno virtual
python -m venv venv
venv\Scripts\activate        # Windows
source venv/bin/activate     # macOS / Linux

# Instalar dependencias
pip install -r requirements.txt

# Ejecutar
python main.py
```

Pulsa **Q** para cerrar la ventana.

## Tecnologías

- [MediaPipe Hands](https://developers.google.com/mediapipe/solutions/vision/hand_landmarker) — detección de mano e identificación de landmarks
- JavaScript + HTML + CSS — versión web sin frameworks
- Python + OpenCV — versión de escritorio
