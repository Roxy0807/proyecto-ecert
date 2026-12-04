import { readFileSync } from 'node:fs';
import path from 'node:path';

export type Titular = {
  producto: string;
  correo: string;
  nombres: string;
  primerApellido: string;
  segundoApellido: string;
  run: string;
  serie: string;
  telefono: string;
};

export type DatosTitulares = {
  facturarCon: number;
  titulares: Titular[];
};

function rutaDe(archivo: string) {
  return path.join(__dirname, '..', 'datos', archivo);
}

export function leerTitulares(archivo = process.env.DATOS ?? 'titulares.json'): DatosTitulares {
  const datos = JSON.parse(readFileSync(rutaDe(archivo), 'utf8')) as DatosTitulares;
  if (!datos.titulares?.length) {
    throw new Error(`El archivo datos/${archivo} no trae titulares.`);
  }
  if (!datos.titulares[datos.facturarCon - 1]) {
    throw new Error(`En datos/${archivo}, facturarCon debe ser un número de titular que exista.`);
  }
  return datos;
}

export function leerRunInvalido(): string {
  const datos = JSON.parse(readFileSync(rutaDe('caso-fallido.json'), 'utf8')) as { run: string };
  if (!datos.run) {
    throw new Error('El archivo datos/caso-fallido.json no trae el campo run.');
  }
  return datos.run;
}
