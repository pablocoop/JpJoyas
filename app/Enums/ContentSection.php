<?php

namespace App\Enums;

/**
 * Textos institucionales editables desde el dashboard.
 */
enum ContentSection: string
{
    case Descripcion = 'descripcion';
    case Historia = 'historia';

    public function label(): string
    {
        return match ($this) {
            self::Descripcion => 'Presentación',
            self::Historia => 'Quién soy',
        };
    }

    /** @return list<string> */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
