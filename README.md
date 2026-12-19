<p align="right"><strong>English</strong> · <a href="README.es.md" lang="es">Español</a></p>

<p align="center"><img src="docs/images/Cafe-Blockchain.svg" width="88" alt="CoffeeChain"></p>
<h1 align="center">CoffeeChain · API</h1>
<p align="center">How the API reconstructs a product’s journey</p>
<p align="center"><a href="https://github.com/YeisonMunoz69/trazabilidad-cafe-frontend#readme">Web app</a> · <strong>API</strong> · <a href="https://github.com/YeisonMunoz69/trazabilidad-cafe-ExportSol#readme">ExportSol</a> · <a href="https://github.com/YeisonMunoz69/coffee-traceability#readme">Remix variant</a></p>

To find where a bag of coffee was grown, the API starts with its distribution record. It reads the lot ID, looks up the farm, processing, consolidation and dispatch, then checks whether that particular bag was sold. Two bags from the same lot can have different sales histories.

[![The web app requests product history from NestJS. The server uses ethers to read contracts deployed on Ganache.](docs/images/api-en.svg)](docs/images/api-en.svg)

The [traceability controller](src/trazabilidad/trazabilidad.controller.ts) assembles the results. The [blockchain service](src/blockchain/blockchain.service.ts) loads six contract interfaces and uses the local account to record transactions. The [web app](https://github.com/YeisonMunoz69/trazabilidad-cafe-frontend#readme) only needs the server’s HTTP address.

## Setting up the API

Use Git, Node.js 22 and npm. Deploy the contracts to Ganache with [ExportSol](https://github.com/YeisonMunoz69/trazabilidad-cafe-ExportSol#readme) first. Keep the local node running.

```sh
git clone https://github.com/YeisonMunoz69/trazabilidad-cafe-backend.git
cd trazabilidad-cafe-backend
npm ci
```

1. In the API root, update [contract-addresses.json](contract-addresses.json) and the six files in [abis/](abis/) with the outputs of that deployment. If you reset the chain, deploy again and refresh the addresses before building.
2. Create `.env` beside `package.json`. Fill in the second line with the private key of a disposable account funded with test currency on that network. Keep the file local.

```dotenv
BLOCKCHAIN_RPC_URL=http://127.0.0.1:7545
BLOCKCHAIN_PRIVATE_KEY=
```

```sh
npm run start:dev
```

The [server](src/main.ts) listens on port `3010` and allows the local app at `localhost:5173` or `127.0.0.1:5173`. Farm and traceability routes use the `/api` prefix. The other routes start with the stage name.

## Testing the full journey

In another terminal in this repository, run the [fictional sample](test/recorrido-local.mjs) **only against your local API connected to a test network**. The script writes records. Use a fresh lot ID for each run, for instance `node test/recorrido-local.mjs CAUCA-02` on the next run.

```sh
node test/recorrido-local.mjs
curl http://127.0.0.1:3010/api/trazabilidad/producto/CAUCA-01-1
```

The first run sells product `CAUCA-01-1` in Cali. The response includes the following fields.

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

For `CAUCA-01-2`, the same `producto.venta` field is `null`. The test also checks that the API rejects a mismatched dispatch reference, a zero product count and a second sale of the same product.

## Writing records by stage

| Stage | Request | How it connects |
| --- | --- | --- |
| [Farm](src/registro-finca/registro-finca.controller.ts) | `POST /api/registro-finca` | `idLote` identifies the origin. The response includes `loteHash`. |
| [Processing](src/procesamiento/procesamiento.controller.ts) | `POST /procesamiento` | Send `loteHash` as `previousStageHash`. |
| [Consolidation](src/consolidacion/consolidacion.controller.ts) | `POST /consolidacion` | Use `procesamientoHash` and record the weight in kg. |
| [Dispatch](src/despacho/despacho.controller.ts) | `POST /despacho` | Use `consolidacionHash` and record the route. |
| [Distribution](src/distribucion/distribucion.controller.ts) | `POST /distribucion/iniciar` | Use `despachoHash`, total grams and unit count. This creates the first unit. |
| Additional unit | `POST /distribucion/crear-producto` | Keep `despachoHash` and supply the weight in grams and a new index starting at 2. |
| [Sale](src/venta/venta.controller.ts) | `POST /venta` | Identify the product and send its `distribucionHash`. |

## Queries and limitations

- `GET /distribucion/lote/:idLote` returns the IDs assigned to the units. Use each product ID to request its history.
- `GET /api/trazabilidad/autenticidad/:idProducto` compares the reference stored at distribution with the dispatch record. Physical origin certification requires separate evidence.
- `GET /api/trazabilidad/estadisticas` returns cumulative counts in `estadisticas`. The [serializer](src/common/interceptors/bigint-serializer.interceptor.ts) converts large integers to strings. Check `success` even when the HTTP request succeeds.

`npm test -- --runInBand` and `npm run test:e2e -- --runInBand` run the NestJS tests without deploying contracts. The end-to-end sample journey requires the six ExportSol contracts and a live local test network. The [Remix variant](https://github.com/YeisonMunoz69/coffee-traceability#readme) uses a different interface.
