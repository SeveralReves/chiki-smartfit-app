<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role', 16)->nullable();
            $table->boolean('active')->default(false);
            $table->boolean('can_review_cases')->default(false);
        });
        DB::statement("ALTER TABLE users ADD CONSTRAINT users_smartfit_role_check CHECK (
            role IN ('admin', 'adviser') AND role IS NOT NULL
            OR role IS NULL AND NOT active AND NOT can_review_cases
        )");

        Schema::create('cities', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100)->unique();
            $table->boolean('active')->default(false);
            $table->timestampsTz();
        });

        Schema::create('branches', function (Blueprint $table) {
            $table->id();
            $table->foreignId('city_id')->constrained()->restrictOnDelete();
            $table->string('name', 100);
            $table->boolean('active')->default(false);
            $table->timestampsTz();
            $table->unique(['city_id', 'name']);
            $table->unique(['city_id', 'id']);
        });

        Schema::create('branch_user', function (Blueprint $table) {
            $table->foreignId('branch_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->primary(['branch_id', 'user_id']);
            $table->index('user_id');
        });

        Schema::create('routing_rules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('city_id')->constrained()->restrictOnDelete();
            $table->foreignId('branch_id');
            $table->foreignId('adviser_id')->nullable();
            $table->string('whatsapp_e164', 16)->nullable();
            $table->boolean('active')->default(false);
            $table->smallInteger('priority')->default(0);
            $table->timestampsTz();
            $table->foreign(['city_id', 'branch_id'])->references(['city_id', 'id'])->on('branches')->restrictOnDelete();
            $table->foreign(['branch_id', 'adviser_id'])->references(['branch_id', 'user_id'])->on('branch_user')->restrictOnDelete();
        });
        DB::unprepared(<<<'SQL'
            ALTER TABLE routing_rules ADD CONSTRAINT routing_rules_destination_check CHECK (
                priority >= 0 AND (whatsapp_e164 IS NULL OR whatsapp_e164 ~ '^\+[1-9][0-9]{1,14}$')
                AND (NOT active OR whatsapp_e164 IS NOT NULL)
            );
            CREATE UNIQUE INDEX routing_rules_destination_unique
                ON routing_rules (city_id, branch_id, adviser_id) NULLS NOT DISTINCT;
            CREATE UNIQUE INDEX routing_rules_active_priority_unique
                ON routing_rules (city_id, priority) WHERE active;
            SQL);

        Schema::create('frame_references', function (Blueprint $table) {
            $table->id();
            $table->string('source', 60);
            $table->string('source_key', 100);
            $table->string('model', 120);
            $table->string('variant', 120)->nullable();
            $table->decimal('a_mm', 6, 2);
            $table->decimal('dbl_mm', 6, 2);
            $table->decimal('temple_mm', 6, 2)->nullable();
            $table->decimal('actual_width_mm', 6, 2)->nullable();
            $table->boolean('active')->default(false);
            $table->boolean('publishable')->default(false);
            $table->string('public_url', 2048)->nullable();
            $table->timestampTz('source_updated_at')->nullable();
            $table->timestampsTz();
            $table->unique(['source', 'source_key']);
        });
        DB::statement('ALTER TABLE frame_references ADD CONSTRAINT frame_references_dimensions_check CHECK (
            a_mm BETWEEN 0.01 AND 9999.99 AND dbl_mm BETWEEN 0.01 AND 9999.99
            AND temple_mm BETWEEN 0.01 AND 9999.99 AND actual_width_mm BETWEEN 0.01 AND 9999.99
        )');
    }

    public function down(): void
    {
        Schema::dropIfExists('frame_references');
        Schema::dropIfExists('routing_rules');
        Schema::dropIfExists('branch_user');
        Schema::dropIfExists('branches');
        Schema::dropIfExists('cities');
        DB::statement('ALTER TABLE users DROP CONSTRAINT users_smartfit_role_check');
        Schema::table('users', fn (Blueprint $table) => $table->dropColumn(['role', 'active', 'can_review_cases']));
    }
};
