import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch

# ─── helpers ──────────────────────────────────────────────────────────────────
def entity_box(ax, x, y, title, fields, w=3.2, row_h=0.38, title_h=0.52,
               color_title='#1565C0', color_body='#E3F2FD', color_pk='#FFF9C4'):
    rows = len(fields)
    total_h = title_h + rows * row_h
    # sombra
    shadow = FancyBboxPatch((x+0.06, y-total_h-0.06), w, total_h,
                             boxstyle="round,pad=0.04", linewidth=0,
                             facecolor='#9E9E9E', alpha=0.25, zorder=1)
    ax.add_patch(shadow)
    # cuerpo
    body = FancyBboxPatch((x, y-total_h), w, total_h,
                           boxstyle="round,pad=0.04", linewidth=1.5,
                           edgecolor='#1565C0', facecolor=color_body, zorder=2)
    ax.add_patch(body)
    # cabecera
    header = FancyBboxPatch((x, y-title_h), w, title_h,
                             boxstyle="round,pad=0.04", linewidth=0,
                             facecolor=color_title, zorder=3)
    ax.add_patch(header)
    ax.text(x + w/2, y - title_h/2, title,
            ha='center', va='center', fontsize=9, fontweight='bold',
            color='white', zorder=4)
    # campos
    for i, (fname, ftype, is_pk, is_fk) in enumerate(fields):
        fy = y - title_h - (i + 0.5) * row_h
        # fondo amarillo para PK
        if is_pk:
            pkbg = FancyBboxPatch((x+0.04, fy - row_h/2 + 0.03), w-0.08, row_h-0.06,
                                   boxstyle="round,pad=0.02", linewidth=0,
                                   facecolor=color_pk, zorder=3)
            ax.add_patch(pkbg)
        prefix = 'PK ' if is_pk else ('FK ' if is_fk else '   ')
        ax.text(x + 0.18, fy, prefix + fname,
                ha='left', va='center', fontsize=7.2, zorder=4,
                color='#1A237E' if is_pk else '#37474F')
        ax.text(x + w - 0.12, fy, ftype,
                ha='right', va='center', fontsize=6.5, color='#546E7A', zorder=4,
                style='italic')
    return (x, y, x+w, y-total_h)   # bbox

def arrow(ax, x1, y1, x2, y2, label=''):
    ax.annotate('', xy=(x2, y2), xytext=(x1, y1),
                arrowprops=dict(arrowstyle='->', color='#1565C0',
                                lw=1.4, connectionstyle='arc3,rad=0.0'))
    if label:
        mx, my = (x1+x2)/2, (y1+y2)/2
        ax.text(mx+0.05, my+0.05, label, fontsize=6.5, color='#B71C1C')

# ═══════════════════════════════════════════════════════════════════════════════
# DIAGRAMA 1 – db_academico
# ═══════════════════════════════════════════════════════════════════════════════
fig1, ax1 = plt.subplots(figsize=(11, 6))
ax1.set_xlim(0, 11); ax1.set_ylim(-6, 1)
ax1.axis('off')
ax1.set_facecolor('#FAFAFA')
fig1.patch.set_facecolor('#FAFAFA')
ax1.set_title('Diagrama ER — db_academico', fontsize=14, fontweight='bold',
              color='#0D47A1', pad=12)

# titulo_academico
entity_box(ax1, 0.3, 0,
    'titulo_academico',
    [('id',     'INT PK AI',  True,  False),
     ('nombre', 'VARCHAR(100)', False, False),
     ('nivel',  'TINYINT',    False, False)])

# profesor
entity_box(ax1, 4.0, 0,
    'profesor',
    [('id',               'INT PK AI',   True,  False),
     ('cedula',           'VARCHAR(20)', False, False),
     ('nombres',          'VARCHAR(100)',False, False),
     ('apellidos',        'VARCHAR(100)',False, False),
     ('email',            'VARCHAR(150)',False, False),
     ('telefono',         'VARCHAR(20)', False, False),
     ('fecha_vinculacion','DATE',        False, False),
     ('estado',           'ENUM',        False, False),
     ('created_at',       'TIMESTAMP',   False, False),
     ('updated_at',       'TIMESTAMP',   False, False)])

# profesor_titulo (tabla intermedia)
entity_box(ax1, 1.5, -3.2,
    'profesor_titulo',
    [('id',             'INT PK AI',   True,  False),
     ('profesor_id',    'INT FK',      False, True),
     ('titulo_id',      'INT FK',      False, True),
     ('institucion',    'VARCHAR(150)',False, False),
     ('anio_obtencion', 'YEAR',        False, False)],
    color_title='#6A1B9A', color_body='#F3E5F5')

# Flechas
arrow(ax1, 3.2, -3.55, 1.5+3.2, -0.8, '1')   # profesor_titulo → profesor
arrow(ax1, 1.5, -3.55, 0.3+3.2, -0.8, '1')   # profesor_titulo → titulo

ax1.text(5.5, -5.7,
         'PK = Primary Key    FK = Foreign Key    AI = AUTO_INCREMENT',
         ha='center', fontsize=7.5, color='#546E7A',
         bbox=dict(boxstyle='round,pad=0.4', facecolor='white', edgecolor='#B0BEC5'))

plt.tight_layout()
fig1.savefig('/home/claude/parcial-db/diagramas/academico.png', dpi=150, bbox_inches='tight')
plt.close(fig1)
print("academico.png generado")

# ═══════════════════════════════════════════════════════════════════════════════
# DIAGRAMA 2 – db_repositorio
# ═══════════════════════════════════════════════════════════════════════════════
fig2, ax2 = plt.subplots(figsize=(14, 8))
ax2.set_xlim(0, 14); ax2.set_ylim(-8.5, 1)
ax2.axis('off')
ax2.set_facecolor('#FAFAFA')
fig2.patch.set_facecolor('#FAFAFA')
ax2.set_title('Diagrama ER — db_repositorio', fontsize=14, fontweight='bold',
              color='#0D47A1', pad=12)

# estado_tesis
entity_box(ax2, 0.2, 0,
    'estado_tesis',
    [('id',          'INT PK AI',   True,  False),
     ('nombre',      'VARCHAR(50)', False, False),
     ('descripcion', 'VARCHAR(255)',False, False)])

# tesis
entity_box(ax2, 4.2, 0,
    'tesis',
    [('id',                'INT PK AI',   True,  False),
     ('titulo',            'VARCHAR(255)',False, False),
     ('resumen',           'TEXT',        False, False),
     ('fecha_inicio',      'DATE',        False, False),
     ('fecha_fin_estimada','DATE',        False, False),
     ('tutor_principal_id','INT (ext FK)',False, True),
     ('cotutor_id',        'INT (ext FK)',False, True),
     ('estado_id',         'INT FK',      False, True),
     ('created_at',        'TIMESTAMP',   False, False),
     ('updated_at',        'TIMESTAMP',   False, False)],
    w=3.6)

# autor
entity_box(ax2, 9.2, 0,
    'autor',
    [('id',        'INT PK AI',   True,  False),
     ('cedula',    'VARCHAR(20)', False, False),
     ('nombres',   'VARCHAR(100)',False, False),
     ('apellidos', 'VARCHAR(100)',False, False),
     ('email',     'VARCHAR(150)',False, False),
     ('programa',  'VARCHAR(150)',False, False)])

# tesis_autor
entity_box(ax2, 7.2, -4.5,
    'tesis_autor',
    [('tesis_id', 'INT PK FK', True,  True),
     ('autor_id', 'INT PK FK', True,  True)],
    color_title='#2E7D32', color_body='#E8F5E9')

# archivo_tesis
entity_box(ax2, 0.2, -4.5,
    'archivo_tesis',
    [('id',         'INT PK AI',   True,  False),
     ('tesis_id',   'INT FK',      False, True),
     ('nombre',     'VARCHAR(255)',False, False),
     ('ruta',       'VARCHAR(500)',False, False),
     ('tipo_mime',  'VARCHAR(100)',False, False),
     ('tamanio_kb', 'INT',         False, False),
     ('uploaded_at','TIMESTAMP',   False, False)],
    color_title='#E65100', color_body='#FFF3E0')

# historial_estado
entity_box(ax2, 4.2, -4.5,
    'historial_estado',
    [('id',          'INT PK AI',   True,  False),
     ('tesis_id',    'INT FK',      False, True),
     ('estado_id',   'INT FK',      False, True),
     ('observacion', 'TEXT',        False, False),
     ('cambiado_por','VARCHAR(100)',False, False),
     ('fecha',       'TIMESTAMP',   False, False)],
    color_title='#AD1457', color_body='#FCE4EC', w=3.6)

# Flechas
# estado_tesis → tesis
arrow(ax2, 4.2,  -0.55, 0.2+3.2, -0.55, 'N:1')
# tesis → historial_estado
arrow(ax2, 4.2+3.6/2, -4.0, 4.2+3.6/2, -4.5, '1:N')
# estado_tesis → historial_estado
arrow(ax2, 3.4, -4.0, 4.2, -5.0, '1:N')
# tesis → archivo_tesis
arrow(ax2, 4.2, -3.0, 0.2+3.2, -4.5, '1:N')
# tesis ↔ autor via tesis_autor
arrow(ax2, 4.2+3.6, -1.8, 7.2,   -4.7, '1:N')
arrow(ax2, 9.2,     -1.8, 7.2+3.2,-4.7,'1:N')

ax2.text(7, -8.1,
         'PK  FK    (ext FK) = referencia a db_academico (validada en aplicacion)',
         ha='center', fontsize=7.5, color='#546E7A',
         bbox=dict(boxstyle='round,pad=0.4', facecolor='white', edgecolor='#B0BEC5'))

plt.tight_layout()
fig2.savefig('/home/claude/parcial-db/diagramas/repositorio.png', dpi=150, bbox_inches='tight')
plt.close(fig2)
print("repositorio.png generado")
