import sys; sys.argv=['x','1']
exec(open('ana.py').read())
agg(); print('NOUVEAUX sauts ≥0,25 m')
for f in (30,60,120): nouveaux(f,.5 if f==30 else .25)
