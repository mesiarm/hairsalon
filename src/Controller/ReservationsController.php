<?php

namespace App\Controller;

use App\Entity\Reservation;
use App\Entity\ReservationStatus;
use App\Repository\DayRepository;
use App\Repository\IntervalRepository;
use App\Repository\ReservationRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Contracts\Translation\TranslatorInterface;

class ReservationsController extends AbstractController
{
    #[Route('/reservations', name: 'reservations', methods: ['GET'])]
    public function index(ReservationRepository $repository): JsonResponse
    {
        // personal data of customers are visible only to the admin
        $withContacts = $this->isGranted('ROLE_ADMIN');

        return $this->json(array_map(static function (Reservation $reservation) use ($withContacts): array {
            $data = [
                'id' => $reservation->getId(),
                'day' => $reservation->getDay(),
                'timeInterval' => $reservation->getTimeInterval(),
                'status' => $reservation->getStatus()->value,
            ];

            if ($withContacts) {
                $data['fullName'] = $reservation->getFullName();
                $data['phone'] = $reservation->getPhone();
                $data['note'] = $reservation->getNote();
            }

            return $data;
        }, $repository->findAll()));
    }

    #[Route('/reservations', name: 'save_reservations', methods: ['POST'])]
    public function save(
        Request $request,
        EntityManagerInterface $entityManager,
        ReservationRepository $reservationRepository,
        IntervalRepository $intervalRepository,
        DayRepository $dayRepository,
        TranslatorInterface $translator
    ): JsonResponse {
        $error = static fn (string $key, int $status): JsonResponse => new JsonResponse(
            ['message' => $translator->trans($key)],
            $status
        );

        $name = trim($request->request->getString('name'));
        $phone = trim($request->request->getString('phone'));
        $note = trim($request->request->getString('note'));

        if ($name === '' || mb_strlen($name) > 50 || $phone === '' || mb_strlen($phone) > 15 || mb_strlen($note) > 255) {
            return $error('reservation.invalid', Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $day = $dayRepository->find((int) $request->request->getString('day_id'));
        $interval = $intervalRepository->find((int) $request->request->getString('interval_id'));

        if ($day === null || $interval === null) {
            return $error('reservation.unknown_term', Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        // a rejected reservation does not block the term
        $active = [ReservationStatus::Pending, ReservationStatus::Confirmed];

        if ($reservationRepository->findOneBy(['day' => $day, 'time_interval' => $interval, 'status' => $active]) !== null) {
            return $error('reservation.taken', Response::HTTP_CONFLICT);
        }

        $reservation = (new Reservation())
            ->setDay($day)
            ->setTimeInterval($interval)
            ->setFullName($name)
            ->setPhone($phone)
            ->setNote($note === '' ? null : $note);

        $entityManager->persist($reservation);
        $entityManager->flush();

        return $this->json(['id' => $reservation->getId()], Response::HTTP_CREATED);
    }

    #[Route('/reservations/{id}/confirm', name: 'confirm_reservation', requirements: ['id' => '\d+'], methods: ['POST'])]
    #[IsGranted('ROLE_ADMIN')]
    public function confirm(
        Reservation $reservation,
        EntityManagerInterface $entityManager,
        TranslatorInterface $translator
    ): JsonResponse {
        // the term of a rejected reservation may already belong to somebody else
        if ($reservation->getStatus() === ReservationStatus::Rejected) {
            return new JsonResponse(['message' => $translator->trans('reservation.rejected')], Response::HTTP_CONFLICT);
        }

        $reservation->setStatus(ReservationStatus::Confirmed);
        $entityManager->flush();

        return $this->json('ok');
    }

    #[Route('/reservations/{id}/reject', name: 'reject_reservation', requirements: ['id' => '\d+'], methods: ['POST'])]
    #[IsGranted('ROLE_ADMIN')]
    public function reject(Reservation $reservation, EntityManagerInterface $entityManager): JsonResponse
    {
        $reservation->setStatus(ReservationStatus::Rejected);
        $entityManager->flush();

        return $this->json('ok');
    }
}
