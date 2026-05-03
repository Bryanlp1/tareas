package com.example.backendtareas.service;

import com.example.backendtareas.model.Tarea;
import com.example.backendtareas.repository.TareaRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class TareaService {

    private final TareaRepository tareaRepository;

    public TareaService(TareaRepository tareaRepository) {
        this.tareaRepository = tareaRepository;
    }

    public List<Tarea> listarTareas() {
        return tareaRepository.findAll();
    }

    public Optional<Tarea> buscarPorId(Long id) {
        return tareaRepository.findById(id);
    }

    public Tarea crearTarea(Tarea tarea) {
        return tareaRepository.save(tarea);
    }

    public Optional<Tarea> actualizarTarea(Long id, Tarea nuevaTarea) {
        return tareaRepository.findById(id).map(tareaExistente -> {
            tareaExistente.setTitulo(nuevaTarea.getTitulo());
            tareaExistente.setDescripcion(nuevaTarea.getDescripcion());
            tareaExistente.setCompletada(nuevaTarea.isCompletada());
            return tareaRepository.save(tareaExistente);
        });
    }

    public boolean eliminarTarea(Long id) {
        if (tareaRepository.existsById(id)) {
            tareaRepository.deleteById(id);
            return true;
        }
        return false;
    }
}
