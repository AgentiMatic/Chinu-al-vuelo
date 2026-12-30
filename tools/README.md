# Chinú al vuelo

La carpeta dist es autónoma. Las herramientas se ejecutan desde la raíz. Instalar con npm install --prefix tools y definir NODE_PATH=$PWD/tools/node_modules. El empaquetado de Cesium Engine y los cargadores se hace con node tools/bundle.cjs.

## Geografía

La base métrica usa la proyección local del juego. Cada unidad equivale aproximadamente a un metro. El origen de la ortofoto está en 9.10434205, −75.39894105. El eje vertical del juego es Y. Los sectores usan un marco local transformado a ECEF en tileset.json. Las alturas son aproximadas. El modelo Copernicus GLO-30 es de superficie, se filtra y se aplica a los vértices de la ortofoto, edificios, vegetación y cables. La física conserva la altura de vuelo sobre el suelo local. La vista ligera proyecta los edificios y el pavimento sobre un plano local.

La consulta tools/overpass.ql se envía a Overpass. Última extracción de overpass.kumi.systems del 28 de diciembre de 2026. Datos © OpenStreetMap contributors bajo ODbL. tools/osm.py toma la respuesta JSON y el archivo dist/homes.js original del commit 32ab8de0c4952c2cdb2f090abb07ceec09a51b5a con las huellas Microsoft. Usar el original para cada regeneración. Requiere GDAL con GEOS. Para el relieve pasar el COG de Copernicus N09 W076 a tools/elevation.py.

Tras modificar huellas, fachadas o relieve ejecutar node tools/tiles.cjs y después node tools/check.cjs. Las mallas comprimidas incluyen rejas, toldos, balcones y vehículos. Toda esta capa es inferida. Evitar alterar el orden del generador de casas sin regenerar. La ortofoto de IGAC y la cartografía conservan sus créditos en el visor. El HDR procede de Poly Haven, Kloofendal 48d Partly Cloudy Puresky, CC0.

## Capturas locales

Con fotografías propias o autorizadas, usar python tools/capture.py fotos centros.txt salida en una máquina con COLMAP, CUDA, trimesh y fast-simplification. Cada fila de centros.txt contiene el nombre del archivo y las coordenadas métricas X Y Z de su cámara en el marco de la captura. Hace falta solapamiento, puntos de vista distintos y alineación comprobada. Se produce una malla de Poisson. Revisar el resultado, retirar superficies flotantes y huecos cerrados por Poisson antes de usarlo. Para renderizar una captura texturizada sin splats usar un GLB autocontenido con texturas integradas. El script no entrena gaussianas. El directorio aligned contiene poses para herramientas externas de reconstrucción.

El botón Mapa permite seleccionar a la vez el GLB y opcionalmente un .splat de 32 bytes por punto con el mismo marco, más un JSON como {"lat":9.10434205,"lon":-75.39894105,"heading":114.33,"height":0}. heading expresa el azimut del eje −Z en grados desde el norte. height es la altura del origen sobre el terreno en metros. Sin JSON, la ubicación y orientación se toman del jugador. La captura se superpone, no elimina automáticamente las fachadas subyacentes. Cuando hay gaussianas, el GLB se oculta y solo alimenta la colisión cenital. La colisión trata la superficie superior como sólida. No admite interiores bajo el techo. No se suben archivos al servidor. Las capturas se descartan al salir. Ejecutar node tools/test-scan.cjs para la prueba sintética de ordenación y altura.

Texturas de superficie de Poly Haven (CC0) correspondientes a grass_path_2, aerial_grass_rock y red_brick_pavers. Los senderos y jardines del parque son recreaciones aproximadas.

## Cobertura de calles y viviendas estimadas

Ejecutar /usr/bin/python3 tools/infill.py desde la raíz tras actualizar las calles o las huellas base. Requiere GDAL con GEOS, Pillow y Node. Genera dist/inferred.js a partir de muestras de la ortofoto y excluye las vías, retiros, plazas, parques y huellas ya ocupadas. Los polígonos en naranja son aproximaciones con colisión y fachadas procedurales. No pertenecen al inventario original de sectores de detalle.
