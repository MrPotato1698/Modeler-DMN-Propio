# IBÑ DMN Rules Engine

Motor de reglas de negocio DMN - Sustituyendo Camunda 8 (para solucionar problemas con la asignatura de Modelado de Negocio)

## Ejecutar en local

### Requisitos previos

- Node.js 18+ instalado
- pnpm

### Instalacion

1. Descarga el proyecto (ZIP o clona el repositorio)

2. Instala las dependencias:

```bash
pnpm install
```

3. Ejecuta el servidor de desarrollo:

```bash
pnpm dev
```

4. Abre el navegador en [http://localhost:3000](http://localhost:3000)

## Como usar

1. **Cargar un archivo DMN**: Arrastra un archivo `.dmn` o `.xml` a la zona de carga, o haz clic para seleccionarlo. Tambien puedes usar uno de los archivos de ejemplo incluidos.

2. **Ver la tabla de decision**: Una vez cargado, veras la tabla de decision con todas las reglas definidas.

3. **Configurar los inputs**: Usa los selectores del formulario para elegir los valores de entrada.

4. **Ejecutar el test**: Haz clic en el boton "TEST" para evaluar las reglas. Las reglas que coincidan se resaltaran en verde.

## Archivos de ejemplo

El proyecto incluye 2 archivos DMN de ejemplo en `/public/samples/`:

- `ejemplo1.dmn` - Decide on Eligibility
- `ejemplo2.dmn` - Decide on Upgrade Eligibility

## Estructura del proyecto

```
/app
  /page.tsx          # Pagina principal
  /layout.tsx        # Layout con metadata
  /globals.css       # Estilos globales (tema IBÑ)

/components
  /header.tsx        # Cabecera con logo
  /file-upload.tsx   # Zona de carga de archivos
  /file-info.tsx     # Informacion del archivo cargado
  /decision-table.tsx # Tabla de decision visual
  /input-form.tsx    # Formulario de inputs
  /result-panel.tsx  # Panel de resultados
  /sample-files.tsx  # Botones para archivos de ejemplo

/lib
  /dmn-parser.ts     # Parser y evaluador DMN

/public
  /samples/          # Archivos DMN de ejemplo
```

## Tecnologias

- **Next.js** - Framework React
- **TypeScript** - Tipado estatico
- **Tailwind CSS** - Estilos
- **shadcn/ui** - Componentes UI
- **v0.dev** - Ayuda inicial para crear boceto

---

*Este motor sustituye a Camunda 8 para testing de reglas DMN*
