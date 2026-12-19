// Prueba de integración. Usar solo con una API local conectada a Ganache de prueba.
import assert from 'node:assert/strict';

const api = 'http://127.0.0.1:3010';
const idLote = process.argv[2] || 'CAUCA-01';
assert.match(idLote, /^[A-Za-z0-9_-]{1,48}$/);
const idProducto = `${idLote}-1`;
const idSegundo = `${idLote}-2`;

async function solicitar(ruta, datos, esperado = true) {
  const res = await fetch(api + ruta, {
    method: datos ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json' },
    body: datos ? JSON.stringify(datos) : undefined,
    redirect: 'error',
    signal: AbortSignal.timeout(30000),
  });
  assert.ok(res.ok, `${ruta} devolvió HTTP ${res.status}`);
  const body = await res.json();
  assert.equal(body.success, esperado, `${ruta} · ${body.error || 'respuesta inesperada'}`);
  return body;
}

const finca = await solicitar('/api/registro-finca', {
  idLote,
  nombreProductor: 'Finca de prueba',
  ubicacionFinca: 'Cauca',
  coordenadasGPS: '0,0',
  altitud: 1750,
  variedadCafe: 'Castillo',
  fechaCosecha: 1780315200,
  resultadosCata: 'Panela y cítricos',
  nivelHumedad: 11,
});
const proceso = await solicitar('/procesamiento', {
  idLote,
  tipoBeneficio: 'Lavado',
  duracionFermentacion: 18,
  condicionesSecado: 'Secado al sol',
  temperaturaTostado: 195,
  duracionTostado: 12,
  certificaciones: 'Sin certificaciones',
  previousStageHash: finca.loteHash,
});
const lote = await solicitar('/consolidacion', {
  idLote,
  cantidadTotal: 1, // kg
  documentosDigitales: 'Ficha de prueba',
  calidad: 'Primera',
  precioFijado: 40000,
  previousStageHash: proceso.procesamientoHash,
});
const consolidado = await solicitar(`/consolidacion/${idLote}`);
const envio = await solicitar('/despacho', {
  idLote,
  numeroDocumento: 'DEMO-01',
  fechaDespacho: Number(consolidado.datos.fechaConsolidacion),
  paisDestino: 'Colombia',
  rutaLogistica: 'Popayán a Cali',
  transportista: 'Transporte de prueba',
  tiempoEstimadoArribo: 4,
  previousStageHash: lote.consolidacionHash,
});

const reparto = {
  idLote,
  cantidadTotal: 1000, // gramos
  cantidadProductos: 2,
  previousStageHash: envio.despachoHash,
};
const ruta = '/distribucion/iniciar';
await solicitar(ruta, { ...reparto, previousStageHash: finca.loteHash }, false);
await solicitar(ruta, { ...reparto, cantidadProductos: 0 }, false);
const inicio = await solicitar(ruta, reparto);
assert.deepEqual(inicio.idsProductos, [idProducto]);
assert.equal(inicio.productos[0].id, idProducto);
assert.equal(inicio.productos[0].peso, '500');
const extra = { idLote, pesoProducto: 500, indice: 2, previousStageHash: envio.despachoHash };
const crear = '/distribucion/crear-producto';
await solicitar(crear, { ...extra, previousStageHash: finca.loteHash }, false);
assert.equal((await solicitar(crear, extra)).idProducto, idSegundo);
for (const recurso of ['productos', 'lote']) {
  const lista = await solicitar(`/distribucion/${recurso}/${idLote}`);
  assert.deepEqual(lista.productos, [idProducto, idSegundo]);
}

const historial = '/api/trazabilidad/producto/';
const antes = await solicitar(historial + idProducto);
assert.equal(antes.trazabilidad.producto.venta, null);
const venta = {
  idProducto,
  ubicacionVenta: 'Cali',
  metodoPago: 'Efectivo',
  precioVenta: 25000,
  previousStageHash: inicio.productos[0].hash,
};
await solicitar('/venta', venta);
await solicitar('/venta', venta, false);

const { trazabilidad: { producto, lote: origen } } = await solicitar(historial + idProducto);
assert.equal(origen.id, idLote);
assert.equal(origen.origen.variedadCafe, 'Castillo');
assert.equal(origen.procesamiento.tipoBeneficio, 'Lavado');
assert.equal(origen.consolidacion.cantidadTotal, '1');
assert.equal(origen.despacho.numeroDocumento, 'DEMO-01');
assert.ok(origen.despacho.fechaDespacho >= origen.consolidacion.fechaConsolidacion);
assert.equal(producto.datos.idLoteOriginal, idLote);
assert.equal(producto.datos.pesoProducto, '500');
assert.equal(producto.venta.ubicacionVenta, 'Cali');
assert.equal(producto.venta.precioVenta, '25000');
const segundo = (await solicitar(historial + idSegundo)).trazabilidad.producto;
assert.equal(segundo.venta, null);
assert.equal(segundo.datos.pesoProducto, '500');
for (const id of [idProducto, idSegundo]) {
  const estado = await solicitar('/api/trazabilidad/autenticidad/' + id);
  assert.equal(estado.esAutentico, true);
  assert.equal(estado.esVendido, id === idProducto);
}
console.log(`OK · ${idLote} · ${idProducto} vendido en Cali · ${idSegundo} sin venta · 500 g cada uno`);
