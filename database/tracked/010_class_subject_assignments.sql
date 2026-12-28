CREATE TABLE IF NOT EXISTS class_subject_assignments(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  class_id uuid NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  subject_id uuid NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  academic_year_id uuid NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(school_id,class_id,subject_id,academic_year_id)
);

CREATE INDEX IF NOT EXISTS idx_class_subject_assignments_scope
  ON class_subject_assignments(school_id,class_id,academic_year_id);

INSERT INTO class_subject_assignments(school_id,class_id,subject_id,academic_year_id)
SELECT DISTINCT tsa.school_id,tsa.class_id,tsa.subject_id,tsa.academic_year_id
FROM teacher_subject_assignments tsa
JOIN classes c ON c.id=tsa.class_id AND c.school_id=tsa.school_id
JOIN subjects s ON s.id=tsa.subject_id AND s.school_id=tsa.school_id
JOIN academic_years ay ON ay.id=tsa.academic_year_id AND ay.school_id=tsa.school_id
WHERE COALESCE(tsa.is_active,true)=true
  AND tsa.class_id IS NOT NULL
  AND tsa.subject_id IS NOT NULL
  AND tsa.academic_year_id IS NOT NULL
ON CONFLICT(school_id,class_id,subject_id,academic_year_id) DO NOTHING;
