<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Theater extends Model
{
    use HasFactory;
    protected $primaryKey = 'theater_id';

    /**
     * Boot method - Tự động tạo slug khi tạo rạp
     */
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($theater) {
            if (empty($theater->slug)) {
                $theater->slug = Str::slug($theater->name);
            }
        });
    }

    protected $fillable = [
        'name',
        'slug',
        'city_id',
        'address',
        'phone',
        'description',
        'image_url',
        'latitude',
        'longitude',
        'is_active',
    ];

    protected $casts = [
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
        'is_active' => 'boolean',
    ];

    public function city()
    {
        return $this->belongsTo(City::class, 'city_id', 'city_id');
    }

    public function rooms()
    {
        return $this->hasMany(Room::class, 'theater_id', 'theater_id');
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeByCity($query, $cityId)
    {
        return $query->where('city_id', $cityId);
    }
}
