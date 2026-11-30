import type { PhotopoemSelectionConfigurationRequest, PhotopoemSelectionDTO } from "~/utils/types";

export const usePhotopoemSelection = () => {
    function fetchAll() {
        return $fetch<PhotopoemSelectionDTO[]>("/api/photopoem_selection");
    }

    function updateConfiguration(payload: PhotopoemSelectionConfigurationRequest) {
        return $fetch<PhotopoemSelectionDTO[]>("/api/photopoem_selection/configuration", {
            method: "PUT",
            body: payload
        });
    }

    return { fetchAll, updateConfiguration };
};
