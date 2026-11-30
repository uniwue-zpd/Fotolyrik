package de.uniwue.dachs.fotolyrik_backend.service;

import de.uniwue.dachs.fotolyrik_backend.DTO.PhotopoemSelectionDTO;
import de.uniwue.dachs.fotolyrik_backend.DTO.PhotopoemSelectionConfigurationRequest;
import de.uniwue.dachs.fotolyrik_backend.DTO.PhotopoemSelectionConfigurationRequest.SelectionSnapshot;
import de.uniwue.dachs.fotolyrik_backend.DTO.PhotopoemSelectionRequest;
import de.uniwue.dachs.fotolyrik_backend.model.Photopoem;
import de.uniwue.dachs.fotolyrik_backend.model.PhotopoemSelection;
import de.uniwue.dachs.fotolyrik_backend.model.PhotopoemSelectionType;
import de.uniwue.dachs.fotolyrik_backend.repository.PhotopoemRepository;
import de.uniwue.dachs.fotolyrik_backend.repository.PhotopoemSelectionRepository;
import de.uniwue.dachs.fotolyrik_backend.utils.enums.AccessLevel;
import de.uniwue.dachs.fotolyrik_backend.utils.mapper.PhotopoemSelectionMapper;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;

@Service
public class PhotopoemSelectionService {
    private final PhotopoemSelectionRepository photopoemSelectionRepository;
    private final PhotopoemRepository photopoemRepository;
    private final PhotopoemSelectionMapper photopoemSelectionMapper;

    public PhotopoemSelectionService(PhotopoemSelectionRepository photopoemSelectionRepository,
            PhotopoemRepository photopoemRepository,
            PhotopoemSelectionMapper photopoemSelectionMapper) {
        this.photopoemSelectionRepository = photopoemSelectionRepository;
        this.photopoemRepository = photopoemRepository;
        this.photopoemSelectionMapper = photopoemSelectionMapper;
    }

    /**
     * GET all photopoem selections in carousel order, with legacy records ordered by ID.
     * @return a {@link List} of {@link PhotopoemSelectionDTO} objects
     */
    @Transactional(readOnly = true)
    public List<PhotopoemSelectionDTO> getAllPhotopoemSelections() {
        return photopoemSelectionRepository.findAll()
                .stream()
                .map(photopoemSelectionMapper::PhotopoemSelectionToPhotopoemSelectionDTO)
                .sorted(selectionOrder()).toList();
    }

    /**
     * GET photopoem selections of the given type in carousel order, with legacy records ordered by ID.
     * @param type the selection type to find
     * @return a {@link List} of matching {@link PhotopoemSelectionDTO} objects
     */
    @Transactional(readOnly = true)
    public List<PhotopoemSelectionDTO> getPhotopoemSelectionsByType(PhotopoemSelectionType type) {
        return photopoemSelectionRepository.findAllByTypeOrderByIdAsc(type)
                .stream()
                .map(photopoemSelectionMapper::PhotopoemSelectionToPhotopoemSelectionDTO)
                .sorted(selectionOrder()).toList();
    }

    /**
     * GET a photopoem selection by its ID.
     * @param id ID of the selection
     * @return an {@link Optional} containing the selection, or empty if it does not exist
     */
    @Transactional(readOnly = true)
    public Optional<PhotopoemSelectionDTO> getPhotopoemSelectionById(Long id) {
        return photopoemSelectionRepository.findById(id)
                .map(photopoemSelectionMapper::PhotopoemSelectionToPhotopoemSelectionDTO);
    }

    /**
     * Create a selection for a photopoem.
     * @param request the photopoem ID and selection type
     * @return the persisted selection as a {@link PhotopoemSelectionDTO}
     * @throws ResponseStatusException if the request is invalid, the photopoem is missing or already selected
     */
    @Transactional
    public PhotopoemSelectionDTO createPhotopoemSelection(PhotopoemSelectionRequest request) {
        
        validatePhotopoemSelectionRequest(request);
        Photopoem photopoem = findEligiblePhotopoemForSelection(request);
        if (photopoemSelectionRepository.existsByPhotopoem_Id(photopoem.getId())) {
            throw duplicatePhotopoemSelection();
        }
        ensureSingleHighlight(request.type(), null);
        PhotopoemSelection selection = new PhotopoemSelection();
        selection.setPhotopoem(photopoem);
        selection.setType(request.type());
        if (request.type() == PhotopoemSelectionType.CAROUSEL) {
            selection.setCarouselPosition(nextCarouselPosition());
        }
        PhotopoemSelection savedSelection = photopoemSelectionRepository.save(selection);
        return photopoemSelectionMapper.PhotopoemSelectionToPhotopoemSelectionDTO(savedSelection);
    }

    /**
     * Update a selection's photopoem and type.
     * @param id ID of the selection to update
     * @param request the new photopoem ID and selection type
     * @return the updated selection as a {@link PhotopoemSelectionDTO}
     * @throws ResponseStatusException if the request is invalid, a resource is missing or the photopoem is already selected
     */
    @Transactional
    public PhotopoemSelectionDTO updatePhotopoemSelection(Long id, PhotopoemSelectionRequest request) {
        
        validatePhotopoemSelectionRequest(request);
        return photopoemSelectionRepository.findByIdForUpdate(id)
                .map(selection -> {
                    Photopoem photopoem = findEligiblePhotopoemForSelection(request);
                    if (photopoemSelectionRepository.existsByPhotopoem_IdAndIdNot(photopoem.getId(), id)) {
                        throw duplicatePhotopoemSelection();
                    }
                    ensureSingleHighlight(request.type(), id);
                    if (selection.getType() != request.type()) {
                        selection.setCarouselPosition(request.type() == PhotopoemSelectionType.CAROUSEL
                                ? nextCarouselPosition() : null);
                    }
                    selection.setPhotopoem(photopoem);
                    selection.setType(request.type());
                    PhotopoemSelection savedSelection = photopoemSelectionRepository.save(selection);
                    return photopoemSelectionMapper.PhotopoemSelectionToPhotopoemSelectionDTO(savedSelection);
                })
                .orElseThrow(() -> photopoemSelectionNotFound(id));
    }

    /**
     * Delete a photopoem selection by its ID.
     * @param id ID of the selection to delete
     * @throws ResponseStatusException if the selection does not exist
     */
    @Transactional
    public void deletePhotopoemSelection(Long id) {
        
        PhotopoemSelection selection = photopoemSelectionRepository.findByIdForUpdate(id)
                .orElseThrow(() -> photopoemSelectionNotFound(id));
        photopoemSelectionRepository.delete(selection);
    }

    @Transactional
    public List<PhotopoemSelectionDTO> updateConfiguration(PhotopoemSelectionConfigurationRequest request) {
        
        if (request == null || request.carouselIds() == null || request.expectedSelections() == null
                || request.highlightId() == null || request.highlightId() <= 0
                || request.expectedSelections().stream().anyMatch(Objects::isNull)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A highlight, carousel IDs and selection snapshot are required");
        }
        List<PhotopoemSelection> current = photopoemSelectionRepository.findAll();
        Set<Long> selectedIds = new HashSet<>();
        selectedIds.add(request.highlightId());
        Map<Long, Photopoem> photopoems = new HashMap<>();
        photopoems.put(request.highlightId(), findEligiblePhotopoemForSelection(
                new PhotopoemSelectionRequest(request.highlightId(), PhotopoemSelectionType.HIGHLIGHT)));
        for (Long id : request.carouselIds()) {
            if (id == null || id <= 0 || !selectedIds.add(id)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selections must contain distinct positive photopoem IDs");
            }
            photopoems.put(id, findEligiblePhotopoemForSelection(
                    new PhotopoemSelectionRequest(id, PhotopoemSelectionType.CAROUSEL)));
        }
        Map<Long, PhotopoemSelection> existing = new HashMap<>();
        for (PhotopoemSelection selection : current) {
            Long id = selection.getPhotopoem().getId();
            if (selectedIds.contains(id)) {
                existing.put(id, selection);
            } else {
                photopoemSelectionRepository.delete(selection);
            }
        }
        photopoemSelectionRepository.flush();
        saveConfigurationSelection(existing, photopoems, request.highlightId(), PhotopoemSelectionType.HIGHLIGHT, null);
        for (int i = 0; i < request.carouselIds().size(); i++) {
            saveConfigurationSelection(existing, photopoems, request.carouselIds().get(i), PhotopoemSelectionType.CAROUSEL, i);
        }
        photopoemSelectionRepository.flush();
        return getAllPhotopoemSelections();
    }

    private void saveConfigurationSelection(Map<Long, PhotopoemSelection> existing, Map<Long, Photopoem> photopoems,
            Long id, PhotopoemSelectionType type, Integer position) {
        PhotopoemSelection selection = existing.getOrDefault(id, new PhotopoemSelection());
        selection.setPhotopoem(photopoems.get(id));
        selection.setType(type);
        selection.setCarouselPosition(position);
        photopoemSelectionRepository.save(selection);
    }

    private Comparator<PhotopoemSelectionDTO> selectionOrder() {
        return Comparator.comparing(PhotopoemSelectionDTO::getCarouselPosition,
                Comparator.nullsFirst(Comparator.naturalOrder())).thenComparing(PhotopoemSelectionDTO::getId);
    }

    private int nextCarouselPosition() {
        return photopoemSelectionRepository.findAllByTypeOrderByIdAsc(PhotopoemSelectionType.CAROUSEL).stream()
                .map(PhotopoemSelection::getCarouselPosition).filter(Objects::nonNull)
                .max(Integer::compareTo).map(position -> position + 1).orElse(0);
    }

    private void ensureSingleHighlight(PhotopoemSelectionType type, Long exceptId) {
        if (type == PhotopoemSelectionType.HIGHLIGHT
                && photopoemSelectionRepository.findAllByTypeOrderByIdAsc(type).stream()
                .anyMatch(selection -> !Objects.equals(selection.getId(), exceptId))) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A highlight is already selected");
        }
    }

    /**
     * Check that a selection request contains a valid photopoem ID and type.
     * @param request the request to validate
     * @throws ResponseStatusException if required values are missing or invalid
     */
    private void validatePhotopoemSelectionRequest(PhotopoemSelectionRequest request) {
        if (request == null || request.photopoemId() == null || request.photopoemId() <= 0 || request.type() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A positive photopoemId and type are required");
        }
    }

    /**
     * Find the requested photopoem and check carousel image eligibility.
     * @param request the validated selection request
     * @return the locked photopoem
     * @throws ResponseStatusException if the photopoem is missing or ineligible for the carousel
     */
    private Photopoem findEligiblePhotopoemForSelection(PhotopoemSelectionRequest request) {
        Photopoem photopoem = photopoemRepository.findByIdForSelection(request.photopoemId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Photopoem not found"));
        if (request.type() == PhotopoemSelectionType.CAROUSEL
                && (photopoem.getImagesVisible() != AccessLevel.PUBLIC || photopoem.getImages().isEmpty())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "A carousel photopoem must have at least one attached image and public image visibility");
        }
        return photopoem;
    }

    /**
     * @param id ID of the missing selection
     * @return a not-found exception for the selection
     */
    private ResponseStatusException photopoemSelectionNotFound(Long id) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Photopoem selection not found: " + id);
    }

    /**
     * @return a conflict exception for a photopoem that is already selected
     */
    private ResponseStatusException duplicatePhotopoemSelection() {
        return new ResponseStatusException(HttpStatus.CONFLICT, "Photopoem already has a selection");
    }
}
