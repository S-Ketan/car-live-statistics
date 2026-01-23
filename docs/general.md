# Entitäten
- Fahrzeug (Name, Zeitraum)
- Benutzer (= Fahrer / Auto) (Name, Autorisierung)
- Sensor (= Messmittel) (Messgröße)
- Messung (= eigentliche Wert) (Messwert)
- Anhang (Bild, Tabelle) 
- Wartung (Text, Anhang) 
- Fahrt (Fahrzeug, Fahrer, Zeitpunkt, Ausgangsbedingungen, Anhang)
- Fahrzeugparameter
# User Stories
- Als Anwalt will ich die Daten über die Autos erhalten, um sie genügend zu versichern. Sie sollten aktuell sein, damit die Versicherung keine falschen Ansprüche geltend macht. 
- Als Ingenieur für Reifenbau will ich eine langzeitige Aufzeichnung der Messwerte erhalten. So kann ich sehen, wie sich die Abnutzung der Reifen auf das Fahrverhältnis des Autos auswirkt.
- Als Elektroingenieur möchte ich den Zustand und Verbrauch der Batterie im Laufe der Zeit im Auge behalten, um entsprechende Änderungen vorzunehmen und so eine umweltfreundlichere Lösung zu erreichen. Sowohl momentaner Ladezustand (%) als auch Restleben (Apple battery health). Patrick
- Als Fahrer möchte ich geplante oder vergangene Fahrten im System anlegen und mit relevanten Parametern (Fahrzeug, Startzeit, Bedingungen, Anhang, Blutalkoholspiegel) versehen, um die Testfahrten sauber zu dokumentieren und später auswerten und vergleichen zu können. Yassine
- Als Zuschauer möchte ich die Fahrzeugstatistiken sehen, während ich das Rennen anschaue. Vielleicht kann der Fahrer anderen Mitgliedern vorübergehend Zugriff gewähren.
- Als Verantwortlicher will ich zu jedem Testtag ein Inbetriebnahmeprotokoll ausfüllen, um die Sicherheit der Fahrten nachzuvollziehen und zu sehen, dass das Fahrzeug nicht grundlegend verändert wurde und dabei unsicher gemacht wurde. Tom
    - Zugleich eine übersichsseite dazu
- Als Mechaniker möche ich vor Ort diese Prüfprotokolle erstellen, um alles zu dokumentieren und zu zeigen, dass alles geprüft wurde und auftretende Probleme nicht an mangelnder vorbereitung liegen.
- Als Mechatroniker möchte ich das Auto bearbeiten und neue Sensoren einpflegen damit neue Messungen korrekt gespeichert werden
Administrative Standardtasks:
- Als Systemadministrator möchte ich neue Nutzer anlegen, bearbeiten und deren Berechtigungen verwalten, um sicherzustellen, dass nur autorisierte Mitglieder auf sensible Fahrzeugdaten zugreifen oder Änderungen vornehmen können.
    - Nutzer anlegen
    - Nutzer löschen
    - Nutzer bearbeiten
    - Nutzer (Liste) lesen
    - Anmelden
    - Abmelden
    - Messdaten manuell eintragen
# Wireframes
(originale version)
IBN-Protokolle (tom) https://excalidraw.com/#json=CFx3L72fNcq6vEuq4faQA,VXsKxcHi9gWuc397zDxdlQ
Patrick:
https://excalidraw.com/#json=TQqQ5dE2MvP3Iqd3EvnFk,NzHqSknkTMYzJuUnIhcalA 

Yassine:
https://wireframe.cc/wUu154

Ketan : 
https://excalidraw.com/#json=1TkAz60e-TXxVGKdf_0f8,vYRVIVrqiSqN89JPJ3VA0Q
# Style guide
https://hochschulehof-my.sharepoint.com/:p:/g/personal/ndostmann_hof-university_de/EctuYK-tp31OgSAkJnb-1y8BKuvPoqLBCyaiLp0dO2lE9A?e=2FEi40 (Niklas)
# Präsentation db-schema
- Tabellen in englisch und singular, wie java-Klassen
- Migrationen klein und mit leerzeichen, wie python
- ids überall gleich (dann leichter für vererbung)
    - falls z.B. für globale validierung gebraucht
- Diagramm wurde direkt aus schema erstellt, da handschriftliche basis nicht schön
Empfohlener Text
- User
    - Hat name, mail, passwort, standard für anmeldung und profilbild
    - Passwort als Bytes, da gehasht gespeichert wird
    - Äquivalent zum Fahrer
- join zwischen User und Rolle als impliziter join
    - weil keine weiteren daten Benötigt
    - automatisch generiert mit prisma für simplizität
- Rolle
    - hat nur einen Namen
    - Berechtigungen fehlen noch. 
- Drive
    - hat ne strecke auf der gefahren wurde, und wann gefahren wurde
    - date immer als DateTime mit zusätzlichem Zeitstempel
    - Kann man als Zwischentabelle zum Auto gesehen werden
    - Conditions in dem fall die Anfangsbedingungen (wie wetter, straßenbelag)
- Protocol
    - Daten als Json, da wir nicht vorschreiben wollen wie ein Protokoll auszusehen hat
    - Template vom Protokoll ändert sich so selten, dass es nicht in DB gespeichert werden muss
    - Template ist auch nur ein anderes Protokoll, möglichkeit duplizieren(?)
- Attachement für spezielle daten, die irgendwo angehängt werden
    - z. B. Bilder
    - in typescript wird sichergestellt, dass nur an eines angehängt wird; db braucht trotzdem beide spalten
    - dafür entschieden, dass man nicht 20 tabellen nach anhängen suchen muss falls "das bild vom 20.10."
- Vehicle
    - Fahrt braucht auch noch ein Auto
    - hat nur einen namen und profilbild "o.ä."
- Sensor
    - Auto muss auch überwacht werden
    - Jeder sensor hat eine genaue einheit, die er messen kann; messschieber kann keine spannung messen
    - und name für zuordnung "reifentemperatur vorne rechts", “Spannung Zelle 69”
- Measurement
    - Sensor misst natürlich nicht einmalig, sondern periodisch
    - Zeitstempel und wert
    - Sensor kann auch hier eine händische messung sein, z.B. "Abstand, mit hand gemessen", dann aber jedes mal neuer sensor
