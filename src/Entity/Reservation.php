<?php

namespace App\Entity;

use App\Repository\ReservationRepository;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: ReservationRepository::class)]
class Reservation
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(type: 'integer')]
    private $id;

    #[ORM\ManyToOne(targetEntity: Day::class)]
    #[ORM\JoinColumn(nullable: false)]
    private $day;

    #[ORM\ManyToOne(targetEntity: Interval::class)]
    #[ORM\JoinColumn(nullable: false)]
    private $time_interval;

    #[ORM\Column(type: 'string', length: 50)]
    private $fullName;

    #[ORM\Column(type: 'string', length: 15)]
    private $phone;

    #[ORM\Column(type: 'string', length: 255, nullable: true)]
    private $note;

    #[ORM\Column(type: 'string', length: 10, enumType: ReservationStatus::class, options: ['default' => 'pending'])]
    private ReservationStatus $status = ReservationStatus::Pending;

    public function getStatus(): ReservationStatus
    {
        return $this->status;
    }

    public function setStatus(ReservationStatus $status): self
    {
        $this->status = $status;

        return $this;
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getDay(): ?Day
    {
        return $this->day;
    }

    public function setDay(?Day $day): self
    {
        $this->day = $day;

        return $this;
    }

    public function getTimeInterval(): ?Interval
    {
        return $this->time_interval;
    }

    public function setTimeInterval(?Interval $time_interval): self
    {
        $this->time_interval = $time_interval;

        return $this;
    }

    public function getFullName(): ?string
    {
        return $this->fullName;
    }

    public function setFullName(string $fullName): self
    {
        $this->fullName = $fullName;

        return $this;
    }

    public function getPhone(): ?string
    {
        return $this->phone;
    }

    public function setPhone(string $phone): self
    {
        $this->phone = $phone;

        return $this;
    }

    public function getNote(): ?string
    {
        return $this->note;
    }

    public function setNote(?string $note): self
    {
        $this->note = $note;

        return $this;
    }
}
