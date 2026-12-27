# kiwi20003.github.io

Mi blog de ciberseguridad: writeups de máquinas de TryHackMe y DockerLabs, artículos sobre técnicas y proyectos propios.

**Web:** <https://kiwi20003.github.io>

Está hecho con [Jekyll](https://jekyllrb.com) y el tema [Chirpy](https://github.com/cotes2020/jekyll-theme-chirpy). Al subir cambios a `main` se publica solo.

## Verlo en local

```bash
bundle install
bundle exec jekyll serve
```

## Añadir un writeup

Un writeup es un archivo `_posts/AAAA-MM-DD-nombre.md` con esta cabecera:

```yaml
---
title: "Nombre"
description: "Una frase con lo que se hace."
date: 2026-12-26 12:00:00 +0100
categories: [Writeups, TryHackMe] # o DockerLabs
tags: [xss, sql-injection] # solo técnicas
image:
  path: /assets/img/portadas/nombre-v3.png
  alt: "Portada del writeup de Nombre"
tipo: web # web, subida, rce, servicios o cripto
cadena: ["XSS", "SQLi", "Docker"] # hasta tres pasos
render_with_liquid: false
dificultad: Media # Muy fácil, Fácil o Media
maquina: https://tryhackme.com/room/nombre # opcional
---
```

Las tarjetas del inicio salen de esa cabecera. La portada es la imagen que se ve al compartir el enlace, y se genera así (necesita Node y Playwright):

```bash
node tools/portadas.js
```

Los nombres, colores e iconos de cada tipo están en `_data/tipos.yml`.

## Añadir un artículo

Igual que un writeup, pero con `categories: [Artículos, <tema>]` y `tipo: articulo`, sin `dificultad`. Sale en la pestaña Artículos y el más reciente también en el inicio.

## Añadir un proyecto

Se añade una entrada en `_data/proyectos.yml`.

## Cambios que no son de contenido

La fecha de «Actualizado» sale del último commit de cada post. Si un cambio no toca el texto (etiquetas, portadas...), pon `[sin-fecha]` en el mensaje del commit y no contará.

## Licencia

El código parte de [chirpy-starter](https://github.com/cotes2020/chirpy-starter), con licencia [MIT](LICENSE).
