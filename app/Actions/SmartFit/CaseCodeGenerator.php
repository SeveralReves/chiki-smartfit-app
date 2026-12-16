<?php

namespace App\Actions\SmartFit;

class CaseCodeGenerator
{
    public function generate(): string
    {
        return 'SF-'.strtoupper(bin2hex(random_bytes(16)));
    }
}
