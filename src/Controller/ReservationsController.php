<?php

namespace App\Controller;

use App\Entity\Reservation;
use App\Repository\DayRepository;
use App\Repository\IntervalRepository;
use App\Repository\ReservationRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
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

        if ($reservationRepository->findOneBy(['day' => $day, 'time_interval' => $interval]) !== null) {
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

        return $this->json('ok', Response::HTTP_CREATED);
    }
}
