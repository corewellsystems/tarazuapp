ALTER TABLE "platform_settings" ALTER COLUMN "easypaisa" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "platform_settings" ALTER COLUMN "jazzcash" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "platform_settings" ADD COLUMN "bank_iban" text;--> statement-breakpoint
ALTER TABLE "platform_settings" ADD COLUMN "bank_qr" text;--> statement-breakpoint
-- Our real account and WhatsApp number, unless the admin panel already has others.
UPDATE platform_settings SET bank_name = 'Meezan Bank', bank_title = 'MUHAMMAD AMMAR KAMRAN', bank_account = '00300112232550',
  bank_iban = 'PK19MEZN0000300112232550', bank_qr = '0002020102110202000424PK19MEZN0000300112232550100499CC'
  WHERE bank_name = 'SAMPLE BANK';--> statement-breakpoint
UPDATE platform_settings SET whatsapp = '0337 2724023' WHERE whatsapp = '0300 0000000';--> statement-breakpoint
UPDATE platform_settings SET easypaisa = NULL WHERE easypaisa = '0300 0000000';--> statement-breakpoint
UPDATE platform_settings SET jazzcash = NULL WHERE jazzcash = '0300 0000000';
