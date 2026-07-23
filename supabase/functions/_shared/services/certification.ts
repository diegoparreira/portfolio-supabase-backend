import { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.49.4/dist/module/index.d.ts";
import { Database } from "../types/database.types.ts";
import { publicClient } from "../servers/publicClient.ts";
import { buildETag, getMaxUpdatedAt } from "../utils.ts";

type Certification = Database["public"]["Tables"]["certifications"]["Row"];
const CERTIFICATIONS_TABLE = "certifications";

/**
 * Main entry point: fetch all certifications.
 * Returns list ordered by favorite and name.
 * Use this in your handler.
 */
export async function getCertifications() {
    try {
        const supabase: SupabaseClient = publicClient;

        // Fetch all certifications
        const certificationRows = await fetchAllCertifications(supabase);

        // Map to DTOs
        const certifications = certificationRows.map((row) =>
            mapCertificationRowToDTO(row)
        );

        // Calculate content version
        const timestamps = certificationRows.map((c) => c.created_at);
        const contentUpdatedAt = getMaxUpdatedAt(timestamps);
        const etag = buildETag(contentUpdatedAt, certifications.length);

        return {
            data: certifications,
            meta: {
                total: certifications.length,
                etag,
                contentUpdatedAt,
            },
        };
    } catch (error) {
        console.error(error);
        throw error;
    }
}

/**
 * Fetch all certifications from database.
 * Orders by favorite (desc) then name (asc).
 */
async function fetchAllCertifications(
    supabase: SupabaseClient,
): Promise<Certification[]> {
    const { data: rows, error } = await supabase
        .from(CERTIFICATIONS_TABLE)
        .select("*")
        .order("favorite", { ascending: false, nullsFirst: false })
        .order("name", { ascending: true });

    if (error) throw error;

    return (rows || []) as Certification[];
}

/**
 * Pure mapper: convert a certification DB row to DTO.
 * Returns clean object with only frontend-needed fields.
 */
function mapCertificationRowToDTO(certificationRow: Certification) {
    return {
        id: certificationRow.id,
        slug: certificationRow.slug,
        name: certificationRow.name,
        badgeUrl: certificationRow.badge_url,
        certificationUrl: certificationRow.certification_url,
        favorite: certificationRow.favorite ?? false,
        createdAt: certificationRow.created_at
            ? new Date(certificationRow.created_at).toISOString()
            : null,
    };
}
