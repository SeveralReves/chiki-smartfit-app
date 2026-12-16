<?php

namespace Tests;

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Facades\Artisan;
use RuntimeException;

abstract class TestCase extends BaseTestCase
{
    use DatabaseTransactions;

    private static bool $schemaPrepared = false;

    public function createApplication(): Application
    {
        $app = parent::createApplication();
        $config = $app['config'];
        $postgres = $config->get('database.connections.pgsql');

        // Laravel calls this before starting the transaction for each test.
        if (! $app->environment('testing')
            || $app->configurationIsCached()
            || $config->get('database.default') !== 'pgsql'
            || $postgres['driver'] !== 'pgsql'
            || $postgres['host'] !== 'db-test'
            || (string) $postgres['port'] !== '5432'
            || $postgres['database'] !== 'smartfit_test'
            || $postgres['username'] !== 'smartfit_test'
            || filled($postgres['url'])
            || filled(env('DATABASE_URL'))
        ) {
            throw new RuntimeException('Las pruebas requieren PostgreSQL en db-test/smartfit_test y configuración sin caché ni URL.');
        }

        $identity = $app['db']->connection()->selectOne('select current_database() as db, current_user as username');

        if ($identity->db !== 'smartfit_test' || $identity->username !== 'smartfit_test') {
            throw new RuntimeException('La conexión de pruebas respondió con una base o un usuario inesperados.');
        }

        if (! self::$schemaPrepared) {
            if (Artisan::call('migrate', ['--no-interaction' => true]) !== 0) {
                throw new RuntimeException(Artisan::output());
            }

            self::$schemaPrepared = true;
        }

        return $app;
    }
}
