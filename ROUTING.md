# Calculadora Mini-Vac

La página calcula automáticamente estimaciones para los puntos del catálogo. Por defecto utiliza una red simplificada de distancias aproximadas. No es un motor de navegación y no verifica en tiempo real calles, sentidos únicos o peajes. La interfaz informa este límite.

Para activar rutas de Google, configurar en el servidor de Vercel `GOOGLE_MAPS_API_KEY` y `ENABLE_GOOGLE_ROUTES=true`. La clave debe estar restringida a Routes API y protegida como secreto de servidor. Antes de activar, configurar facturación, cuotas y alertas de presupuesto en Google Cloud. La aplicación no crea claves ni habilita facturación.

El servidor solicita alternativas sin tráfico en vivo y pide evitar peajes. Selecciona la de menor distancia entre las alternativas devueltas sin información de peaje detectado. Google puede devolver rutas con peajes o carecer de cobertura. La aplicación no garantiza la ruta más corta de toda la red ni la ausencia absoluta de peajes. Si falla el proveedor, muestra una referencia claramente identificada.

La ida y el regreso se consultan por separado cuando Google está habilitado. En la red de referencia los tramos son simétricos y aproximados. La tarifa base es $1.25 por km. Se incluyen hasta 5 minutos de espera. Para la demora por tráfico indicada por el cliente, los primeros 30 minutos no agregan cargo y cada bloque adicional de 30 minutos o fracción agrega $5. El precio final se negocia con el conductor.

Los puntos están definidos en `routing-data.js`. Los nombres de zonas se representan con lugares concretos y el cliente debe confirmar el punto de recogida. Antes de habilitar el proveedor facturable, proteger el endpoint con límites de uso y revisar sus resultados para Panamá.
