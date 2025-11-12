# Instrucciones para Subir el Proyecto a Git

## Opción 1: GitHub (Recomendado)

### Paso 1: Crear el repositorio en GitHub

1. Ve a [GitHub](https://github.com) e inicia sesión
2. Haz clic en el botón "+" en la esquina superior derecha
3. Selecciona "New repository"
4. Nombre del repositorio: `PrinterAppBluetooth` (o el que prefieras)
5. Descripción: "Aplicación React Native para imprimir tickets en impresora Xprinter 58mm vía Bluetooth"
6. Elige si será público o privado
7. **NO** marques "Initialize this repository with a README" (ya tenemos archivos)
8. Haz clic en "Create repository"

### Paso 2: Conectar el repositorio local con GitHub

Ejecuta estos comandos en la terminal (reemplaza `TU_USUARIO` con tu usuario de GitHub):

```bash
cd /Users/maornelas/PrinterAppBluetooth

# Agregar el repositorio remoto
git remote add origin https://github.com/TU_USUARIO/PrinterAppBluetooth.git

# Cambiar a la rama main (si es necesario)
git branch -M main

# Subir el código
git push -u origin main
```

Si GitHub te pide autenticación, puedes usar:
- **Personal Access Token** (recomendado): Ve a GitHub Settings → Developer settings → Personal access tokens → Generate new token
- O configura SSH: `git remote set-url origin git@github.com:TU_USUARIO/PrinterAppBluetooth.git`

## Opción 2: GitLab

### Paso 1: Crear el repositorio en GitLab

1. Ve a [GitLab](https://gitlab.com) e inicia sesión
2. Haz clic en "New project" o "Crear proyecto"
3. Selecciona "Create blank project"
4. Nombre del proyecto: `PrinterAppBluetooth`
5. Elige visibilidad (público/privado)
6. Haz clic en "Create project"

### Paso 2: Conectar y subir

```bash
cd /Users/maornelas/PrinterAppBluetooth

git remote add origin https://gitlab.com/TU_USUARIO/PrinterAppBluetooth.git
git branch -M main
git push -u origin main
```

## Opción 3: Bitbucket

### Paso 1: Crear el repositorio en Bitbucket

1. Ve a [Bitbucket](https://bitbucket.org) e inicia sesión
2. Haz clic en "Create" → "Repository"
3. Nombre: `PrinterAppBluetooth`
4. Elige visibilidad
5. Haz clic en "Create repository"

### Paso 2: Conectar y subir

```bash
cd /Users/maornelas/PrinterAppBluetooth

git remote add origin https://bitbucket.org/TU_USUARIO/PrinterAppBluetooth.git
git branch -M main
git push -u origin main
```

## Verificar el Estado

Para verificar que todo está correcto:

```bash
# Ver el repositorio remoto configurado
git remote -v

# Ver el estado del repositorio
git status

# Ver el historial de commits
git log --oneline
```

## Comandos Útiles para el Futuro

```bash
# Agregar cambios
git add .

# Hacer commit
git commit -m "Descripción de los cambios"

# Subir cambios
git push

# Ver diferencias
git diff

# Ver historial
git log
```

## Notas Importantes

- El archivo `.gitignore` ya está configurado para excluir:
  - `node_modules/`
  - `ios/Pods/`
  - `ios/build/`
  - `android/build/`
  - `android/app/build/`
  - Y otros archivos temporales

- **NO** subas archivos sensibles como:
  - Keystores de producción
  - Archivos `.env` con secretos
  - Credenciales de API

- Si necesitas compartir configuración pero no secretos, usa archivos `.env.example`

