# ⚡ Generador de Informes Técnicos

Aplicación web para generar informes técnicos en PDF con registro fotográfico, membrete personalizado y datos del trabajo. Funciona 100% en el navegador, sin servidor, sin instalación.

---

## ✨ Características

- **Sin backend** — todo corre en el navegador con JavaScript vanilla
- **Membrete profesional** — logo de empresa, datos del técnico, fecha y contacto
- **Campos del trabajo** — sitio/cliente, emplazamiento, descripción, reclamo y solución aplicada
- **Registro fotográfico en 4 secciones:**
  - 📷 Antes
  - 📷 Después
  - 📷 Detalles / Materiales
  - 📷 Hallazgos fuera del trabajo
- **Leyenda por foto** — cada imagen acepta una descripción opcional
- **PDF con múltiples páginas** — salto automático de página, mini-header en páginas secundarias y footer con paginación
- **Nombre de archivo automático** — `informe_[cliente]_[fecha].pdf`

---

## 📁 Estructura del proyecto

```
📁 informe-tecnico/
├── index.html   → Estructura HTML de la aplicación
├── style.css    → Estilos, variables de diseño y responsive
└── app.js       → Lógica de la app y generación del PDF
```

---

## 🚀 Uso

1. Descargá o cloná el repositorio
2. Abrí `index.html` en tu navegador (Chrome o Edge recomendado)
3. Completá los datos de la empresa y del trabajo
4. Subí el logo y las fotos por sección
5. Hacé clic en **Generar PDF**

> Requiere conexión a internet solo para cargar la librería jsPDF desde CDN.

---

## 🧰 Tecnologías utilizadas

| Tecnología | Uso |
|---|---|
| HTML5 / CSS3 | Estructura y estilos |
| JavaScript (Vanilla) | Lógica de la aplicación |
| [jsPDF 2.5.1](https://github.com/parallax/jsPDF) | Generación del PDF en el navegador |
| Google Fonts (Syne + DM Sans) | Tipografía |

---

## 📄 Estructura del PDF generado

```
┌─────────────────────────────────────────┐
│  [Logo]  Nombre empresa                 │
│          Técnico · Cargo                │
│          Teléfono | Email      [Fecha]  │
├═════════════════════════════════════════╡
│  DATOS DEL TRABAJO                      │
│  ┌─────────────────────────────────┐   │
│  │ Sitio / Cliente                 │   │
│  │ Emplazamiento / Dirección       │   │
│  └─────────────────────────────────┘   │
│                                         │
│  DESCRIPCIÓN DEL TRABAJO               │
│  Descripción                            │
│  Reclamo / Problema detectado          │
│  Solución aplicada                      │
│                                         │
│  FOTOGRAFÍAS — ANTES                   │
│  [ foto 1 ] [ foto 2 ]                 │
│  [ foto 3 ] [ foto 4 ]                 │
│                                         │
│  FOTOGRAFÍAS — DESPUÉS                 │
│  ...                                    │
├─────────────────────────────────────────┤
│  Empresa    Teléfono | Email   Pág 1/2 │
└─────────────────────────────────────────┘
```

---

## 🖥️ Capturas

> El diseño de la interfaz usa tema oscuro con tipografía Syne, colores en escala naranja/ámbar y grillas responsivas para la carga de fotos.

---

## 📌 Notas

- Las fotos se procesan localmente con `FileReader`, nunca se suben a ningún servidor
- El PDF se genera y descarga directamente desde el navegador
- Compatible con Chrome, Edge y Firefox modernos

---

## 📜 Licencia

MIT — libre para uso personal y comercial.

---

Creado por **Guido Capucciati**
