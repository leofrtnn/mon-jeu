-- Supprime les comptes créés par les tests automatiques (aucun faux joueur ne doit rester au classement)
delete from auth.users where email like 'slipland-test-%@example.com' or email like '%@example.com';
