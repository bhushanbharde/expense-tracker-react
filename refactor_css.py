from pathlib import Path
root=Path('/mnt/data/stage2_work/src')
# Remove stale Vite starter styles from source tree (not imported anywhere).
for rel in ['index.css','App.css']:
    p=root/rel
    if p.exists(): p.unlink()

# Replace theme-independent literal colors and fallback literals in component CSS.
files=[root/'pages/HomePage.css',root/'pages/TransactionsPage.css',root/'pages/SettingsPage.css',root/'components/expenses/ExpenseForm.css']
for p in files:
    s=p.read_text()
    # Fallbacks are unnecessary because tokens.css is loaded before app styles.
    import re
    s=re.sub(r'var\((--[\w-]+),\s*#[0-9A-Fa-f]{3,8}\)', r'var(\1)', s)
    s=s.replace('#FFFFFF','var(--text-on-summary)').replace('#ffffff','var(--text-on-summary)')
    s=s.replace('rgba(255, 255, 255, 0.2)','var(--summary-overlay-border)')
    s=s.replace('rgba(255, 255, 255, 0.22)','var(--summary-overlay-border-strong)')
    s=s.replace('rgba(255, 255, 255, 0.12)','var(--summary-overlay-soft)')
    s=s.replace('rgba(255, 255, 255, 0.24)','var(--summary-overlay-medium)')
    s=s.replace('rgba(255, 255, 255, 0.78)','var(--summary-text-muted)')
    s=s.replace('rgba(255, 255, 255, 0.9)','var(--summary-text-strong)')
    s=s.replace('rgba(255, 255, 255, 0.8)','var(--summary-text-muted)')
    s=s.replace('rgba(255, 255, 255, 0.95)','var(--summary-text-strong)')
    s=s.replace('rgba(255, 255, 255, 0.68)','var(--summary-text-subtle)')
    s=s.replace('rgba(255, 255, 255, 0.07)','var(--summary-decoration-soft)')
    s=s.replace('rgba(255, 255, 255, 0.06)','var(--summary-decoration-subtle)')
    p.write_text(s)

# One Piece-specific values are represented by theme tokens, not literals in feature CSS.
replacements={
'#087EBA':'var(--onepiece-blue)', '#086A9D':'var(--onepiece-blue-deep)', '#075985':'var(--onepiece-blue-dark)',
'#17324D':'var(--onepiece-navy)', '#056494':'var(--onepiece-blue-deep)', '#18B6A4':'var(--onepiece-teal)',
'#F5B82E':'var(--onepiece-gold)', '#FFD166':'var(--onepiece-gold-light)', '#C49A42':'var(--onepiece-gold-muted)',
'#FFFCF5':'var(--onepiece-cream)', '#FFF8EB':'var(--onepiece-cream-page)', '#FFF0D4':'var(--onepiece-cream-muted)',
'#FCE8BD':'var(--onepiece-cream-deep)', '#EAD9B9':'var(--onepiece-border)', '#DDF3FF':'var(--onepiece-sky)',
'#B8DFF2':'var(--onepiece-sky-border)', '#E5B33D':'var(--onepiece-gold-border)', '#64778A':'var(--onepiece-text-muted)',
'rgba(245, 184, 46, 0.35)':'var(--onepiece-gold-border-soft)',
'rgba(245, 184, 46, 0.2)':'var(--onepiece-gold-border-subtle)',
'rgba(245, 184, 46, 0.09)':'var(--onepiece-gold-surface-soft)',
'rgba(245, 184, 46, 0.55)':'var(--onepiece-gold-border-strong)',
'rgba(8, 126, 186, 0.22)':'var(--onepiece-blue-shadow)',
'rgba(23, 50, 77, 0.06)':'var(--onepiece-card-shadow)',
'rgba(23, 50, 77, 0.14)':'var(--onepiece-modal-shadow)',
'rgba(8, 126, 186, 0.12)':'var(--onepiece-focus-ring)',
'rgba(245, 184, 46, 0.06)':'var(--onepiece-gold-inset)',
'rgba(245, 184, 46, 0.18)':'var(--onepiece-gold-surface)',
}
for rel in ['pages/HomePage.css','pages/TransactionsPage.css']:
    p=root/rel; s=p.read_text()
    # apply longer strings first
    for old,new in sorted(replacements.items(), key=lambda x:-len(x[0])): s=s.replace(old,new)
    p.write_text(s)

# Replace header theme-specific hardcoded colors with semantic theme variables.
p=root/'styles/layout.css'; s=p.read_text()
for old,new in {
'rgba(249, 247, 252, 0.38)':'var(--header-overlay-strong)',
'rgba(249, 247, 252, 0.20)':'var(--header-overlay-medium)',
'rgba(249, 247, 252, 0.04)':'var(--header-overlay-soft)',
'#1F1937':'var(--header-title-color)', '#403451':'var(--header-subtitle-color)',
'#29382F':'var(--header-title-color)', '#354C3B':'var(--header-subtitle-color)',
'rgba(255, 255, 255, 0.25)':'var(--header-text-shadow)',
'rgba(255, 255, 255, 0.35)':'var(--header-text-shadow-strong)',
'var(--shadow-color, rgba(0, 0, 0, 0.08))':'var(--shadow-color)',
'rgba(255, 248, 235, 0.82)':'var(--header-overlay-strong)',
'rgba(255, 248, 235, 0.55)':'var(--header-overlay-medium)',
'rgba(255, 248, 235, 0.08)':'var(--header-overlay-soft)',
'#17324D':'var(--header-title-color)', '#294E69':'var(--header-subtitle-color)',
'rgba(255, 255, 255, 0.4)':'var(--header-text-shadow-strong)',
}.items(): s=s.replace(old,new)
p.write_text(s)

# Add semantic tokens to default theme and per-theme overrides where needed.
p=root/'styles/tokens.css'; s=p.read_text()
needle='  /* Typography */\n'
base='''  /* Shared component semantics */
  --text-on-summary: #FFFFFF;
  --summary-overlay-border: rgba(255, 255, 255, 0.2);
  --summary-overlay-border-strong: rgba(255, 255, 255, 0.22);
  --summary-overlay-soft: rgba(255, 255, 255, 0.12);
  --summary-overlay-medium: rgba(255, 255, 255, 0.24);
  --summary-text-muted: rgba(255, 255, 255, 0.78);
  --summary-text-strong: rgba(255, 255, 255, 0.9);
  --summary-text-subtle: rgba(255, 255, 255, 0.68);
  --summary-decoration-soft: rgba(255, 255, 255, 0.07);
  --summary-decoration-subtle: rgba(255, 255, 255, 0.06);

  /* Theme artwork headers */
  --header-overlay-strong: rgba(249, 247, 252, 0.38);
  --header-overlay-medium: rgba(249, 247, 252, 0.2);
  --header-overlay-soft: rgba(249, 247, 252, 0.04);
  --header-title-color: var(--text-primary);
  --header-subtitle-color: var(--text-secondary);
  --header-text-shadow: rgba(255, 255, 255, 0.25);
  --header-text-shadow-strong: rgba(255, 255, 255, 0.35);

'''
s=s.replace(needle,base+needle,1)
# Insert anime/ghibli/onepiece header tokens and onepiece UI tokens before their closing blocks.
# Anime block ends immediately before STUDIO GHIBLI comment.
marker='\n\n/* ========================================\n   STUDIO GHIBLI'
anime='''
  --header-overlay-strong: rgba(249, 247, 252, 0.38);
  --header-overlay-medium: rgba(249, 247, 252, 0.2);
  --header-overlay-soft: rgba(249, 247, 252, 0.04);
  --header-title-color: #21164D;
  --header-subtitle-color: #705A91;
  --header-text-shadow: rgba(255, 255, 255, 0.25);
  --header-text-shadow-strong: rgba(255, 255, 255, 0.35);
'''
s=s.replace(marker, '\n'+anime+marker,1)
marker='\n\n:root[data-theme="onepiece"]'
ghibli='''
  --header-overlay-strong: rgba(247, 245, 236, 0.38);
  --header-overlay-medium: rgba(247, 245, 236, 0.2);
  --header-overlay-soft: rgba(247, 245, 236, 0.04);
  --header-title-color: #29382F;
  --header-subtitle-color: #354C3B;
  --header-text-shadow: rgba(255, 255, 255, 0.25);
  --header-text-shadow-strong: rgba(255, 255, 255, 0.35);
'''
s=s.replace(marker, '\n'+ghibli+marker,1)
# onepiece block is last; add before its closing brace (file ends with });)
end='  --summary-shadow: rgba(8, 126, 186, 0.22);\n}'
one='''  --summary-shadow: rgba(8, 126, 186, 0.22);

  /* One Piece / Grand Line component palette */
  --onepiece-blue: #087EBA;
  --onepiece-blue-deep: #056494;
  --onepiece-blue-dark: #075985;
  --onepiece-teal: #18B6A4;
  --onepiece-navy: #17324D;
  --onepiece-gold: #F5B82E;
  --onepiece-gold-light: #FFD166;
  --onepiece-gold-muted: #C49A42;
  --onepiece-cream: #FFFCF5;
  --onepiece-cream-page: #FFF8EB;
  --onepiece-cream-muted: #FFF0D4;
  --onepiece-cream-deep: #FCE8BD;
  --onepiece-border: #EAD9B9;
  --onepiece-sky: #DDF3FF;
  --onepiece-sky-border: #B8DFF2;
  --onepiece-gold-border: #E5B33D;
  --onepiece-text-muted: #64778A;
  --onepiece-gold-border-soft: rgba(245, 184, 46, 0.35);
  --onepiece-gold-border-subtle: rgba(245, 184, 46, 0.2);
  --onepiece-gold-surface-soft: rgba(245, 184, 46, 0.09);
  --onepiece-gold-border-strong: rgba(245, 184, 46, 0.55);
  --onepiece-blue-shadow: rgba(8, 126, 186, 0.22);
  --onepiece-card-shadow: rgba(23, 50, 77, 0.06);
  --onepiece-modal-shadow: rgba(23, 50, 77, 0.14);
  --onepiece-focus-ring: rgba(8, 126, 186, 0.12);
  --onepiece-gold-inset: rgba(245, 184, 46, 0.06);
  --onepiece-gold-surface: rgba(245, 184, 46, 0.18);

  --header-overlay-strong: rgba(255, 248, 235, 0.82);
  --header-overlay-medium: rgba(255, 248, 235, 0.55);
  --header-overlay-soft: rgba(255, 248, 235, 0.08);
  --header-title-color: #17324D;
  --header-subtitle-color: #294E69;
  --header-text-shadow: rgba(255, 255, 255, 0.25);
  --header-text-shadow-strong: rgba(255, 255, 255, 0.4);
}'''
if end not in s: raise SystemExit('onepiece end marker not found')
s=s.replace(end,one,1)
p.write_text(s)
