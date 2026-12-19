<p align="right"><a href="README.md" lang="en">English</a> · <strong>Español</strong></p>

<p align="center"><img src="docs/images/Cafe-Blockchain.svg" width="88" alt="CoffeeChain"></p>
<h1 align="center">CoffeeChain · API</h1>
<p align="center">Cómo la API reconstruye el recorrido de un producto</p>
<p align="center"><a href="https://github.com/YeisonMunoz69/trazabilidad-cafe-frontend/blob/main/README.es.md">Aplicación web</a> · <strong>API</strong> · <a href="https://github.com/YeisonMunoz69/trazabilidad-cafe-ExportSol/blob/main/README.es.md">ExportSol</a> · <a href="https://github.com/YeisonMunoz69/coffee-traceability/blob/master/README.es.md">Variante en Remix</a></p>

Para responder dónde se cultivó una bolsa de café, la API comienza por la distribución. Allí encuentra el identificador del lote, consulta su origen, procesamiento, consolidación y despacho, y verifica si alguien compró esa unidad. Dos bolsas del mismo lote pueden tener historias de venta distintas.

[![La web consulta el historial en NestJS. El servidor usa ethers para leer los contratos desplegados en Ganache.](docs/images/api-es.svg)](docs/images/api-es.svg)

El [controlador de trazabilidad](src/trazabilidad/trazabilidad.controller.ts) reúne los resultados. El [servicio de blockchain](src/blockchain/blockchain.service.ts) carga las seis interfaces de contrato y usa la cuenta local para registrar operaciones. La [web](https://github.com/YeisonMunoz69/trazabilidad-cafe-frontend/blob/main/README.es.md) solo necesita la dirección HTTP del servidor.

## Preparar la API

Usa Git, Node.js 22 y npm. Primero despliega los contratos en Ganache con [ExportSol](https://github.com/YeisonMunoz69/trazabilidad-cafe-ExportSol/blob/main/README.es.md). Deja el nodo local activo.

```sh
git clone https://github.com/YeisonMunoz69/trazabilidad-cafe-backend.git
cd trazabilidad-cafe-backend
npm ci
```

1. En la raíz de la API, actualiza [contract-addresses.json](contract-addresses.json) y los seis archivos de [abis/](abis/) con los que generó ese despliegue. Si reinicias la cadena desde cero, vuelve a desplegar y actualiza las direcciones antes de compilar.
2. Crea `.env` junto a `package.json`. Completa la segunda línea con la clave de una cuenta desechable con saldo de prueba en la misma red. Mantén el archivo en tu equipo.

```dotenv
BLOCKCHAIN_RPC_URL=http://127.0.0.1:7545
BLOCKCHAIN_PRIVATE_KEY=
```

```sh
npm run start:dev
```

El [servidor](src/main.ts) escucha en el puerto `3010` y admite la web local en `localhost:5173` o `127.0.0.1:5173`. Las rutas de finca y trazabilidad llevan el prefijo `/api`. Las demás empiezan directamente por el nombre de la etapa.

## Probar el recorrido completo

En otra terminal, desde este repositorio, ejecuta la [prueba con datos ficticios](test/recorrido-local.mjs) **solo contra tu API local conectada a una red de prueba**. El script escribe registros. Usa un lote nuevo en cada ejecución, por ejemplo `node test/recorrido-local.mjs CAUCA-02` para repetir.

```sh
node test/recorrido-local.mjs
curl http://127.0.0.1:3010/api/trazabilidad/producto/CAUCA-01-1
```

En la primera ejecución, el producto `CAUCA-01-1` se vende en Cali. La consulta devuelve, entre otros campos, los siguientes datos.

```json
{
  "success": true,
  "trazabilidad": {
    "producto": {
      "id": "CAUCA-01-1",
      "datos": { "idLoteOriginal": "CAUCA-01", "pesoProducto": "500" },
      "venta": { "ubicacionVenta": "Cali", "precioVenta": "25000" }
    },
    "lote": { "id": "CAUCA-01", "origen": { "variedadCafe": "Castillo" } }
  }
}
```

Para `CAUCA-01-2`, el mismo campo `producto.venta` vale `null`. La prueba también comprueba que el servidor rechace una referencia de despacho equivocada, un reparto entre cero unidades y una segunda venta del mismo producto.

## Escritura por etapas

| Etapa | Solicitud | Dato que conecta la operación |
| --- | --- | --- |
| [Finca](src/registro-finca/registro-finca.controller.ts) | `POST /api/registro-finca` | `idLote` identifica el origen y la respuesta entrega `loteHash`. |
| [Procesamiento](src/procesamiento/procesamiento.controller.ts) | `POST /procesamiento` | Envía `loteHash` en `previousStageHash`. |
| [Consolidación](src/consolidacion/consolidacion.controller.ts) | `POST /consolidacion` | Usa `procesamientoHash` y registra el peso en kg. |
| [Despacho](src/despacho/despacho.controller.ts) | `POST /despacho` | Usa `consolidacionHash` y registra la ruta. |
| [Distribución](src/distribucion/distribucion.controller.ts) | `POST /distribucion/iniciar` | Usa `despachoHash`, el total en gramos y la cantidad de unidades. Se crea la primera. |
| Unidad adicional | `POST /distribucion/crear-producto` | Conserva `despachoHash` y proporciona el peso en gramos y un índice nuevo desde 2. |
| [Venta](src/venta/venta.controller.ts) | `POST /venta` | Identifica el producto y envía su `distribucionHash`. |

## Consultas y límites

- `GET /distribucion/lote/:idLote` devuelve los identificadores de las unidades. El historial se consulta con el ID de cada producto.
- `GET /api/trazabilidad/autenticidad/:idProducto` compara la referencia de distribución con el despacho. Es una comprobación de esos registros, con alcance distinto al de una certificación de origen.
- `GET /api/trazabilidad/estadisticas` entrega conteos acumulados en `estadisticas`. El [serializador](src/common/interceptors/bigint-serializer.interceptor.ts) convierte los enteros grandes en cadenas. Comprueba `success` incluso si la respuesta HTTP es satisfactoria.

`npm test -- --runInBand` y `npm run test:e2e -- --runInBand` ejecutan las pruebas de NestJS sin desplegar contratos. La prueba del recorrido requiere los seis contratos de ExportSol y una red local activa. La [variante de Remix](https://github.com/YeisonMunoz69/coffee-traceability/blob/master/README.es.md) tiene una interfaz distinta.
