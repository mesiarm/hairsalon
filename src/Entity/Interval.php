<?php

namespace App\Entity;

use App\Repository\IntervalRepository;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: IntervalRepository::class)]
#[ORM\Table(name: '`interval`')]
class Interval
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(type: 'integer')]
    private $id;

    #[ORM\Column(type: 'string', length: 10)]
    private $fromTime;

    #[ORM\Column(type: 'string', length: 10)]
    private $toTime;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getFromTime(): ?string
    {
        return $this->fromTime;
    }

    public function setFromTime(string $fromTime): self
    {
        $this->fromTime = $fromTime;

        return $this;
    }

    public function getToTime(): ?string
    {
        return $this->toTime;
    }

    public function setToTime(string $toTime): self
    {
        $this->toTime = $toTime;

        return $this;
    }
}
