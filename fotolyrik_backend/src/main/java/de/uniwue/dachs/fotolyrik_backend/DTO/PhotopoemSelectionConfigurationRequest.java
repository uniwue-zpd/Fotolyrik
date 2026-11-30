package de.uniwue.dachs.fotolyrik_backend.DTO;

import de.uniwue.dachs.fotolyrik_backend.model.PhotopoemSelectionType;

import java.util.List;

public record PhotopoemSelectionConfigurationRequest(
        Long highlightId,
        List<Long> carouselIds,
        List<SelectionSnapshot> expectedSelections) {

    public record SelectionSnapshot(Long id, Long photopoemId, PhotopoemSelectionType type, Integer carouselPosition) {}
}
