# Backend Tareas - Spring Boot

Este backend expone una API REST para hacer CRUD de tareas.

## Ejecutar

```bash
mvn spring-boot:run
```

## URL base local

```txt
http://localhost:8080/api/tareas
```

## URL desde celular en la misma red WiFi

```txt
http://192.168.0.2:8080/api/tareas
```

## Endpoints

| Método | Ruta | Acción |
|---|---|---|
| GET | /api/tareas | Listar tareas |
| GET | /api/tareas/{id} | Buscar tarea por ID |
| POST | /api/tareas | Crear tarea |
| PUT | /api/tareas/{id} | Actualizar tarea |
| DELETE | /api/tareas/{id} | Eliminar tarea |

## JSON para crear o actualizar

```json
{
  "titulo": "Estudiar Spring Boot",
  "descripcion": "Practicar CRUD cliente-servidor",
  "completada": false
}
```
