---
title: Proyectos
icon: fas fa-code
order: 5
description: Scripts y herramientas de Kiwi20003 en Bash y Python, con enlace al código.
---

<div class="proyectos">
{% for p in site.data.proyectos %}
<section class="proyecto">
<span class="proyecto-lenguaje">{{ p.lenguaje }}</span>
<h2>{{ p.nombre }}</h2>
{{ p.descripcion | markdownify }}
<a class="proyecto-codigo" href="{{ p.codigo }}" aria-label="Ver código de {{ p.nombre }}">Ver código</a>
</section>
{% endfor %}
</div>
