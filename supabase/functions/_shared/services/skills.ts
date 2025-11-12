import { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.49.4/dist/module/index.d.ts";
import { Database } from "../types/database.types.ts";
import { publicClient } from "../servers/publicClient.ts";
import { buildETag, getMaxUpdatedAt } from "../utils.ts";

type Skill = Database["public"]["Tables"]["skills"]["Row"];
const SKILLS_TABLE = "skills";

/**
 * Main entry point: fetch all skills.
 * Returns list ordered by favorite and name.
 * Use this in your handler.
 */
export async function getSkills() {
    try {
        const supabase: SupabaseClient = publicClient;

        // Fetch all skills
        const skillRows = await fetchAllSkills(supabase);

        // Map to DTOs
        const skills = skillRows.map((row) => mapSkillRowToDTO(row));

        // Calculate content version
        const timestamps = skillRows.map((s) => s.created_at);
        const contentUpdatedAt = getMaxUpdatedAt(timestamps);
        const etag = buildETag(contentUpdatedAt, skills.length);

        return {
            data: skills,
            meta: {
                total: skills.length,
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
 * Fetch all skills from database.
 * Orders by favorite (desc) then name (asc).
 */
async function fetchAllSkills(supabase: SupabaseClient): Promise<Skill[]> {
    const { data: rows, error } = await supabase
        .from(SKILLS_TABLE)
        .select("*")
        .order("favorite", { ascending: false, nullsFirst: false })
        .order("name", { ascending: true });

    if (error) throw error;

    return (rows || []) as Skill[];
}

/**
 * Pure mapper: convert a skill DB row to DTO.
 * Returns clean object with only frontend-needed fields.
 */
function mapSkillRowToDTO(skillRow: Skill) {
    return {
        id: skillRow.id,
        name: skillRow.name,
        iconUrl: skillRow.icon_url,
        favorite: skillRow.favorite ?? false,
        createdAt: skillRow.created_at
            ? new Date(skillRow.created_at).toISOString()
            : null,
    };
}
