# HabilIA

Diseña herramientas y habilidades que un agente sepa usar. Aplicación web de un solo fichero.

**Usar la app:** https://fborrasumh.github.io/habilia/

**Idiomas:** español (por defecto), inglés, portugués; selector en la barra superior (o `?lang=en` / `?lang=pt` en la URL).

## Qué hace

- Revisa por código cada herramienta: nombre genérico, descripción corta o sin «cuándo usarla», parámetros ambiguos, descripciones que se solapan y respuestas con datos que no ayudan a decidir.
- Revisa el SKILL.md (formato, longitud, ficheros no mencionados, claves o enlaces) y estima el contexto que ocupa cada nivel de carga.
- Prueba de elección: un modelo elige leyendo solo nombres, descripciones y parámetros; el código compara con lo que tú esperabas.
- Propone descripciones nuevas a partir de los fallos de ajuste, sin ver los casos de reserva, y avisa si una propuesta copia un caso.
- Compara versiones y exporta la habilidad (ZIP), las herramientas (JSON) y un informe (Word).
- Ejemplo completo sin clave, en los tres idiomas.

## Cómo se usa la IA

Con la propia clave de OpenAI, Google Gemini o Anthropic Claude. La clave se guarda solo en el navegador. No hace falta servidor.

## Privacidad

El diseño, los casos y las versiones se guardan en el navegador. Al probar o pedir mejoras salen hacia el proveedor elegido los nombres, las descripciones y las peticiones, con correos, DNI/NIE y teléfonos enmascarados; antes del primer envío se enseña una muestra.

## Límites

- Mide la elección de la herramienta, no su ejecución: aquí no se conecta ni se ejecuta ninguna.
- Con pocos casos, el resultado es un indicio.
- El solape entre descripciones se calcula por palabras compartidas: no detecta sinónimos.
- Los tokens son una estimación (4 caracteres por token).
- Probada con los tres proveedores simulados, no con claves reales.

## Autoría

Fernando Borrás Rocher (Universidad Miguel Hernández de Elche).

Basada en los artículos de ingeniería de Anthropic «Writing effective tools for agents», «Introducing advanced tool use» y «Equipping agents for the real world with Agent Skills». Aplicación independiente, sin relación con Anthropic.

ORCID: Fernando Borrás Rocher [0000-0002-5519-4573](https://orcid.org/0000-0002-5519-4573)

## Cómo citar

Borrás Rocher, F. (2026). *HabilIA* (v1.0.0) [Software]. (DOI en trámite)

## Licencia

MIT. Véase [LICENSE](LICENSE).
