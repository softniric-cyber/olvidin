# olvidin.com

Herramientas y juegos del libro *Entre todos se puede*. Es una web estática: no necesita servidor, compilación ni base de datos, y no envía a ningún sitio lo que se escribe o se graba.

## Probarla en tu ordenador

```bash
python3 -m http.server 8000
```

Abre <http://localhost:8000>. Hazlo así y no abriendo `index.html` con doble clic: el micrófono solo funciona en `localhost` o con `https`.

## Publicarla en GitHub Pages

1. Crea un repositorio y sube el contenido de esta carpeta a la raíz de la rama `main`. Incluye los archivos `CNAME` y `.nojekyll`.
2. En el repositorio, entra en **Settings > Pages** y elige la rama `main` y la carpeta `/ (root)`.
3. Comprueba que en **Custom domain** aparece `olvidin.com`.
4. En tu registrador, borra los registros de aparcamiento que tenga el dominio y crea estos:

| Tipo | Nombre | Valor |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| AAAA | `@` | `2606:50c0:8000::153` |
| AAAA | `@` | `2606:50c0:8001::153` |
| AAAA | `@` | `2606:50c0:8002::153` |
| AAAA | `@` | `2606:50c0:8003::153` |
| CNAME | `www` | `TU-USUARIO.github.io` |

5. Cuando GitHub dé el dominio por bueno, activa **Enforce HTTPS**. Sin `https` no funciona el micrófono.

Los códigos QR del libro apuntan a `olvidin.com` y no a `github.io`. Así podrás cambiar de alojamiento sin que el libro impreso deje de funcionar.

Los valores proceden de la [documentación de GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site). Compruébalos allí si algo falla.

## Dos portadas

- `olvidin.com`: para los jugadores. Se puede enseñar a cualquiera.
- `olvidin.com/ayudantes`: para quien prepara la gymkana. No tiene contraseña; solo está apartada.

| Dirección | Qué abre |
| --- | --- |
| `/#jugar` | Partida de prueba |
| `/#jugar-…` | Partida preparada, con la clave y el mensaje dentro |
| `/#escuchar` | Escuchar un audio del derecho |
| `/#enigma` | El último enigma |
| `/ayudantes/#qr` | Código para colorear por coordenadas |
| `/ayudantes/#audio` | Audio al revés |
| `/ayudantes/#cifrar` | Mensajes cifrados |
| `/ayudantes/#aterrizaje` | Preparar una partida |

No cambies estos nombres después de imprimir el libro: sus códigos QR apuntan a `/`, `/ayudantes`, `/ayudantes#audio` y `/ayudantes#aterrizaje`.

## Archivos

- `index.html`: portada de los jugadores
- `ayudantes/index.html`: portada de los ayudantes
- `404.html`: página para direcciones equivocadas
- `css/estilo.css`: diseño, incluida la versión para imprimir
- `js/comun.js`: navegación y utilidades
- `js/partida.js`: codifica una partida dentro de un enlace
- `js/juego.js`, `js/enigma.js`: los juegos
- `js/qr.js`, `js/cifrar.js`, `js/preparar.js`: las herramientas
- `js/audio.js`: da la vuelta a un audio, en las dos portadas
- `js/qrcode-generator.js`: biblioteca de códigos QR
- `fuentes/`: tipografías, servidas desde la propia web

## Ten en cuenta

- El mensaje secreto de una partida va dentro del enlace, codificado pero no cifrado. Alguien con conocimientos técnicos podría leerlo.
- Los enlaces de partidas llevan la dirección de la web: si cambias de dominio, los antiguos dejan de funcionar.

## Licencias de terceros

- qrcode-generator, de Kazuhiko Arase: licencia MIT.
- Grandstander, Nunito Sans y Patrick Hand: SIL Open Font License 1.1. Los textos están en `fuentes/`.
