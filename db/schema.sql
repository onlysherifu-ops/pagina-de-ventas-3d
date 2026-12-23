create table if not exists productos (
  id text primary key, nombre text not null, categoria text not null,
  precio integer not null check (precio > 0), detalle text not null default '',
  foto text not null, creado timestamptz not null default now()
);
create table if not exists intentos (ip text not null, fecha timestamptz not null default now());

insert into productos (id, nombre, categoria, precio, detalle, foto) values
  ('grinch-pack-6', 'Pack 6 Grinch navideños', 'Navidad', 5000, 'Seis figuras de 5 cm con gorro, ideales para el árbol o regalo.', '/productos/grinch.png'),
  ('esferas-nombre', 'Esferas con nombre', 'Navidad', 3500, 'Esfera de 8 cm personalizada con el nombre que quieras.', '/productos/esferas.png'),
  ('maceta-geometrica', 'Maceta geométrica', 'Hogar', 6500, 'Maceta low-poly de 10 cm con drenaje. Varios colores.', '/productos/maceta.png'),
  ('lampara-luna', 'Lámpara luna lithophane', 'Hogar', 15000, 'Luna de 12 cm con luz cálida LED y base de madera.', '/productos/lampara.png'),
  ('soporte-audifonos', 'Soporte audífonos león', 'Escritorio', 9000, 'Soporte firme de 25 cm con silueta de león. Negro mate.', '/productos/soporte.png'),
  ('organizador', 'Organizador de escritorio', 'Escritorio', 8000, 'Módulos para lápices, celular y clips. Se pueden combinar.', '/productos/organizador.png'),
  ('dragon-articulado', 'Dragón articulado', 'Figuras', 7500, 'Dragón flexible de 30 cm, se imprime con todas sus piezas móviles.', '/productos/dragon.png'),
  ('llaveros-pack-5', 'Pack 5 llaveros con nombre', 'Personalizados', 4000, 'Cinco llaveros bicolor con el nombre o texto que elijas.', '/productos/llaveros.png')
on conflict (id) do nothing;
