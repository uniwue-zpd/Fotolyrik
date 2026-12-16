import type {Page, PhotopoemPageable} from "~/utils/types";

export const useFullText = () => {
    function fetchAll() {
        return $fetch<FullTextDTO[]>('/api/fulltexts');
    }

    function fetchById(id: number) {
        return $fetch<FullTextDTO>(`/api/fulltexts/${id}`);
    }

    function create(payload: Partial<FullTextDTO>) {
        return $fetch<FullTextDTO>('/api/fulltexts', {
            method: 'POST',
            body: payload
        });
    }

    function update(id: number, payload: Partial<FullTextDTO>) {
        return $fetch<FullTextDTO>(`/api/fulltexts/${id}`, {
            method: 'PUT',
            body: payload
        });
    }

    function deleteById(id: number) {
        return $fetch<void>(`/api/fulltexts/${id}`, {
            method: 'DELETE'
        });
    }

    function searchFullTexts(query: string) {
        if (!query || query.trim() === '') return Promise.resolve([]);
        return $fetch<FullTextSearchResult[]>(`/api/fulltexts/search?query=${encodeURIComponent(query)}`);
    }

    /** Removes undefined, null and empty-string values so they are not sent as query parameters. */
    function cleanQuery(params: Record<string, any>) {
        return Object.fromEntries(
            Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== '')
        );
    }
    /** Paginated view: page of  FullText DTOs. All filters are optional. */
    function fetchPaginated(params: FullTextPageable) {
        return $fetch<Page<FullTextSearchResult>>('/api/fulltexts', {
            query: { ...cleanQuery(params), view: 'paginated' }
        });
    }

    return {
        fetchAll,
        fetchById,
        create,
        update,
        deleteById,
        searchFullTexts,
        fetchPaginated
    };
};
