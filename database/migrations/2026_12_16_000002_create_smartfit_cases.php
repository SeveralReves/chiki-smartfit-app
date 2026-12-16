<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fit_cases', function (Blueprint $table) {
            $table->id();
            $table->string('case_code', 35)->unique('fit_cases_code_unique');
            $table->string('flow', 16);
            $table->string('child_alias', 80);
            $table->smallInteger('age')->nullable();
            $table->foreignId('city_id')->constrained()->restrictOnDelete();
            $table->foreignId('branch_id')->nullable();
            $table->foreignId('assigned_user_id')->nullable();
            $table->foreignId('assigned_by_user_id')->nullable()->constrained('users')->restrictOnDelete();
            $table->timestampTz('assigned_at')->nullable();
            $table->string('status', 20)->default('pending_review');
            $table->smallInteger('submission_version');
            $table->string('submission_key_hash', 64)->unique();
            $table->string('consent_version', 60);
            $table->timestampTz('consent_accepted_at');
            $table->foreignId('review_started_by_user_id')->nullable()->constrained('users')->restrictOnDelete();
            $table->timestampTz('review_started_at')->nullable();
            $table->foreignId('current_review_id')->nullable();
            $table->timestampsTz();

            $table->foreign(['city_id', 'branch_id'])->references(['city_id', 'id'])->on('branches')->restrictOnDelete();
            $table->foreign(['branch_id', 'assigned_user_id'])->references(['branch_id', 'user_id'])->on('branch_user')->restrictOnDelete();
            $table->index(['branch_id', 'status']);
        });
        DB::unprepared(<<<'SQL'
            ALTER TABLE fit_cases ADD CONSTRAINT fit_cases_submission_check CHECK (
                case_code ~ '^SF-[A-F0-9]{32}$' AND submission_key_hash ~ '^[a-f0-9]{64}$'
                AND submission_version > 0 AND flow IN ('first', 'renewal')
                AND length(btrim(child_alias)) > 0 AND length(btrim(consent_version)) > 0
                AND (age IS NULL OR age >= 0)
            ), ADD CONSTRAINT fit_cases_assignment_check CHECK (
                (assigned_user_id IS NULL OR branch_id IS NOT NULL)
                AND (assigned_at IS NULL) = (assigned_by_user_id IS NULL)
            ), ADD CONSTRAINT fit_cases_status_check CHECK (
                (status = 'pending_review' AND review_started_by_user_id IS NULL AND review_started_at IS NULL AND current_review_id IS NULL)
                OR (status = 'in_review' AND review_started_by_user_id IS NOT NULL AND review_started_at IS NOT NULL AND current_review_id IS NULL)
                OR (status = 'reviewed' AND review_started_by_user_id IS NOT NULL AND review_started_at IS NOT NULL AND current_review_id IS NOT NULL)
            );
            SQL);

        Schema::create('fit_measurements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('fit_case_id')->unique()->constrained()->cascadeOnDelete();
            $table->smallInteger('schema_version');
            $table->string('source', 20);
            $table->string('algorithm_version', 60)->nullable();
            $table->string('scale_method', 20);
            $table->string('quality', 16);
            $table->jsonb('quality_flags')->default('[]');
            foreach (['face_width_px', 'iris_distance_px', 'reference_length_px'] as $column) {
                $table->decimal($column, 9, 3)->nullable();
            }
            foreach (['reference_length_mm', 'estimated_width_mm', 'estimated_iris_mm', 'current_a_mm', 'current_dbl_mm', 'current_temple_mm'] as $column) {
                $table->decimal($column, 6, 2)->nullable();
            }
            $table->timestampTz('created_at')->useCurrent();
        });
        DB::unprepared(<<<'SQL'
            ALTER TABLE fit_measurements ADD CONSTRAINT fit_measurements_values_check CHECK (
                schema_version > 0 AND quality IN ('valid', 'invalid', 'insufficient')
                AND jsonb_typeof(quality_flags) = 'array'
                AND '["face_missing","multiple_faces","pose","lighting","occlusion","reference_invalid","landmarks_insufficient"]'::jsonb @> quality_flags
                AND (algorithm_version IS NULL OR length(btrim(algorithm_version)) > 0)
                AND (face_width_px IS NULL OR face_width_px BETWEEN 0.001 AND 999999.999)
                AND (iris_distance_px IS NULL OR iris_distance_px BETWEEN 0.001 AND 999999.999)
                AND (reference_length_px IS NULL OR reference_length_px BETWEEN 0.001 AND 999999.999)
                AND (reference_length_mm IS NULL OR reference_length_mm BETWEEN 0.01 AND 9999.99)
                AND (estimated_width_mm IS NULL OR estimated_width_mm BETWEEN 0.01 AND 9999.99)
                AND (estimated_iris_mm IS NULL OR estimated_iris_mm BETWEEN 0.01 AND 9999.99)
                AND (current_a_mm IS NULL OR current_a_mm BETWEEN 0.01 AND 9999.99)
                AND (current_dbl_mm IS NULL OR current_dbl_mm BETWEEN 0.01 AND 9999.99)
                AND (current_temple_mm IS NULL OR current_temple_mm BETWEEN 0.01 AND 9999.99)
            ), ADD CONSTRAINT fit_measurements_source_check CHECK (
                (source = 'frame_markings' AND algorithm_version IS NULL AND scale_method = 'none'
                    AND reference_length_px IS NULL AND reference_length_mm IS NULL
                    AND face_width_px IS NULL AND iris_distance_px IS NULL)
                OR (source = 'photo' AND algorithm_version IS NOT NULL AND current_a_mm IS NULL
                    AND current_dbl_mm IS NULL AND current_temple_mm IS NULL AND scale_method IN ('none', 'physical_reference'))
            ), ADD CONSTRAINT fit_measurements_scale_check CHECK (
                (scale_method = 'physical_reference' AND quality = 'valid' AND reference_length_mm IS NOT NULL AND reference_length_px IS NOT NULL)
                OR (scale_method = 'none' AND (source = 'frame_markings' OR quality <> 'valid')
                    AND estimated_width_mm IS NULL AND estimated_iris_mm IS NULL)
            ), ADD CONSTRAINT fit_measurements_estimates_check CHECK (
                (estimated_width_mm IS NULL OR face_width_px IS NOT NULL)
                AND (estimated_iris_mm IS NULL OR iris_distance_px IS NOT NULL)
            );
            SQL);

        Schema::create('case_reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('fit_case_id')->constrained()->cascadeOnDelete();
            $table->foreignId('reviewer_id')->constrained('users')->restrictOnDelete();
            $table->string('decision', 16);
            $table->string('method', 120)->nullable();
            foreach (['physical_face_width_mm', 'professional_pd_mm', 'candidate_a_mm', 'candidate_dbl_mm', 'candidate_temple_mm'] as $column) {
                $table->decimal($column, 6, 2)->nullable();
            }
            $table->string('recommendation', 500)->nullable();
            $table->text('notes')->nullable();
            $table->timestampTz('reviewed_at');
            $table->unique(['fit_case_id', 'id']);
        });
        DB::unprepared(<<<'SQL'
            ALTER TABLE case_reviews ADD CONSTRAINT case_reviews_values_check CHECK (
                decision IN ('confirmed', 'corrected', 'insufficient')
                AND (physical_face_width_mm IS NULL OR physical_face_width_mm BETWEEN 0.01 AND 9999.99)
                AND (professional_pd_mm IS NULL OR professional_pd_mm BETWEEN 0.01 AND 9999.99)
                AND (candidate_a_mm IS NULL OR candidate_a_mm BETWEEN 0.01 AND 9999.99)
                AND (candidate_dbl_mm IS NULL OR candidate_dbl_mm BETWEEN 0.01 AND 9999.99)
                AND (candidate_temple_mm IS NULL OR candidate_temple_mm BETWEEN 0.01 AND 9999.99)
                AND (physical_face_width_mm IS NULL AND professional_pd_mm IS NULL OR nullif(btrim(method), '') IS NOT NULL)
            );
            ALTER TABLE fit_cases ADD CONSTRAINT fit_cases_current_review_fk
                FOREIGN KEY (id, current_review_id) REFERENCES case_reviews (fit_case_id, id);
            CREATE FUNCTION smartfit_immutable_record() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                RAISE EXCEPTION 'SmartFit original or review cannot be updated' USING ERRCODE = '23514';
            END;
            $$;
            CREATE TRIGGER fit_measurements_immutable BEFORE UPDATE ON fit_measurements
                FOR EACH ROW EXECUTE FUNCTION smartfit_immutable_record();
            CREATE TRIGGER case_reviews_immutable BEFORE UPDATE ON case_reviews
                FOR EACH ROW EXECUTE FUNCTION smartfit_immutable_record();
            SQL);

        Schema::create('case_images', function (Blueprint $table) {
            $table->id();
            $table->foreignId('fit_case_id')->constrained()->restrictOnDelete();
            $table->string('disk', 16)->default('smartfit-private');
            $table->string('storage_key', 80)->unique();
            $table->string('mime', 16);
            $table->integer('size_bytes');
            $table->string('purpose', 20);
            $table->timestampTz('retention_until')->nullable();
            $table->timestampTz('created_at')->useCurrent();
            $table->unique(['fit_case_id', 'purpose']);
        });
        DB::unprepared(<<<'SQL'
            ALTER TABLE case_images ADD CONSTRAINT case_images_private_check CHECK (
                disk = 'smartfit-private' AND storage_key ~ '^[a-f0-9]{32}[.](jpg|png|webp)$'
                AND ((mime = 'image/jpeg' AND storage_key LIKE '%.jpg')
                    OR (mime = 'image/png' AND storage_key LIKE '%.png')
                    OR (mime = 'image/webp' AND storage_key LIKE '%.webp'))
                AND size_bytes > 0 AND purpose IN ('first_capture', 'current_frame')
                AND (retention_until IS NULL OR retention_until >= created_at)
            );
            SQL);
    }

    public function down(): void
    {
        Schema::dropIfExists('case_images');
        DB::statement('ALTER TABLE fit_cases DROP CONSTRAINT fit_cases_current_review_fk');
        Schema::dropIfExists('case_reviews');
        Schema::dropIfExists('fit_measurements');
        Schema::dropIfExists('fit_cases');
        DB::statement('DROP FUNCTION smartfit_immutable_record()');
    }
};
